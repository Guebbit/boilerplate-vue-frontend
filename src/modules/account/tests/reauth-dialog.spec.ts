/**
 * `ReauthDialog` — never mounted anywhere before this: `step-up.spec.ts` says so
 * explicitly, driving `useReauthPromptStore()` directly to cover the INTERCEPTOR's park/replay
 * mechanics instead. This is the other half — the dialog's own job once the store is open: submit
 * calls `useReauthStore().reauth()`, success resolves the prompt, a wrong password shows inline and
 * stays open, and closing any other way (cancel) rejects it.
 *
 * `useReauthPromptStore` is the REAL store, not mocked — its open/close wiring is exactly what
 * this component exists to drive, so faking it would test nothing. `useReauthStore` is mocked: its
 * own `reauth()` call is `reauth.spec.ts`'s job, not this dialog's.
 *
 * The 422-vs-anything-else branch this dialog's error message takes is a separate, narrower
 * concern covered by `reauth-dialog-error-message.spec.ts` — kept in its own file since it
 * needs a real (unstubbed) `VDialog` and an identity `t`, neither of which this file uses.
 */
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { mount } from '@vue/test-utils';
import { nextRenderTick } from '../../../../tests/support/unit/mounted-vm';
import { createPinia, setActivePinia } from 'pinia';
import { ref } from 'vue';
import ReauthDialog from '../components/ReauthDialog.vue';
import { useReauthPromptStore } from '@/infrastructure/http/reauth-prompt.ts';
import { useSessionStore } from '@/infrastructure/session.ts';
import { i18n, loadLocale } from '@/i18n';
import vuetify from '@/ui/vuetify';
import { wireModulesIntoCore } from '../../../../tests/support/unit/wire-modules.ts';

// The dialog's copy is `account`'s own dictionary, registered by the module wiring.
wireModulesIntoCore();

/** Stub for the reauth store's `reauth`. */
const reauth = vi.fn();

/** Stub for `reauthMethods`. */
const reauthMethods = vi.fn<() => Promise<string[]>>();

/** Stub for `sendReauthCode`. */
const sendReauthCode = vi.fn<() => Promise<number>>();

/** Whether the mocked store reports a re-authentication in flight. */
const reauthing = ref(false);

/** What `GET /account/2fa` last said, for the code-by-mail button. */
const twoFactorStatus = ref<unknown>(undefined);

/** Stub for the store's emailed-code send. */
const sendMethodCode = vi.fn<(method: string) => Promise<void>>();

/** Seconds left on the emailed code's own resend cooldown. */
const secondsUntilResend = ref(0);

vi.mock('../stores/two-factor.ts', () => ({
    useAccountTwoFactorStore: () => ({
        status: twoFactorStatus,
        secondsUntilResend,
        fetchStatus: () => Promise.resolve(),
        sendMethodCode
    })
}));

vi.mock('../stores/reauth.ts', () => ({
    reauthSendRetryAfter: (error: { retryAfter?: number }) => error.retryAfter,
    reauthMethods: () => reauthMethods(),
    sendReauthCode: () => sendReauthCode(),
    useReauthStore: () => ({ reauth, reauthing })
}));

/** Mounts the dialog with the plugins it needs. */
const mountDialog = () =>
    mount(ReauthDialog, {
        global: {
            plugins: [vuetify, i18n],
            stubs: { VDialog: { template: '<div><slot /></div>' } }
        }
    });

/**
 * Two render ticks: one for the prompt to open, one for the server's method list to arrive and the
 * form it selects to render.
 */
const settled = (wrapper: ReturnType<typeof mountDialog>) =>
    nextRenderTick(wrapper).then(() => nextRenderTick(wrapper));

beforeEach(() => {
    setActivePinia(createPinia());
    reauth.mockReset();
    reauthMethods.mockReset().mockResolvedValue(['password']);
    sendReauthCode.mockReset();
    reauthing.value = false;
    twoFactorStatus.value = undefined;
    secondsUntilResend.value = 0;
    sendMethodCode.mockReset().mockResolvedValue(undefined);
    return loadLocale('en');
});

describe('ReauthDialog', () => {
    it('renders nothing while no step-up is pending', () => {
        expect(mountDialog().find('[data-test="reauth-dialog-password"]').exists()).toBe(false);
    });

    it('shows the password prompt once the store opens it', () => {
        const wrapper = mountDialog();
        /**
         * Never awaited in this case — settling it is what the OTHER cases below assert on.
         * The prompt's outcome is not what this case checks; a cancel rejects it, so catch.
         */
        useReauthPromptStore()
            .requestStepUp()
            .catch(() => undefined);

        return settled(wrapper).then(() => {
            expect(wrapper.find('[data-test="reauth-dialog-password"]').exists()).toBe(true);
            expect(
                wrapper.find('[data-test="reauth-dialog-submit"]').attributes('disabled')
            ).toBeDefined();
        });
    });

    it('resolves the pending step-up once reauth() succeeds', () => {
        reauth.mockResolvedValue(undefined);
        const wrapper = mountDialog();
        const stepUp = useReauthPromptStore().requestStepUp();

        return settled(wrapper).then(() =>
            wrapper
                .get('[data-test="reauth-dialog-password"] input')
                .setValue('correct horse')
                .then(() => wrapper.get('[data-test="reauth-dialog-submit"]').trigger('click'))
                .then(() => {
                    expect(reauth).toHaveBeenCalledWith({
                        method: 'password',
                        password: 'correct horse'
                    });
                    return expect(stepUp).resolves.toBeUndefined();
                })
        );
    });

    it('shows an inline error and stays open when reauth() rejects', () => {
        /**
         * A 422-shaped reject, exactly as `onResponseReject` produces it — the dialog's own
         * 422-vs-anything-else branch is what picks this fixed wording over the failure's
         * raw message, covered in full by `reauth-dialog-error-message.spec.ts`.
         */
        reauth.mockRejectedValue({ status: 422 });
        const wrapper = mountDialog();
        /**
         * Deliberately never settles in this case: a wrong password keeps the prompt open rather
         * than rejecting the caller's promise.
         * The prompt's outcome is not what this case checks; a cancel rejects it, so catch.
         */
        useReauthPromptStore()
            .requestStepUp()
            .catch(() => undefined);

        return settled(wrapper).then(() =>
            wrapper
                .get('[data-test="reauth-dialog-password"] input')
                .setValue('wrong guess')
                .then(() => wrapper.get('[data-test="reauth-dialog-submit"]').trigger('click'))
                .then(() => nextRenderTick(wrapper))
                .then(() => {
                    expect(wrapper.find('[data-test="reauth-dialog-password"]').exists()).toBe(
                        true
                    );
                    expect(wrapper.text()).toContain('That password is not right. Try again.');
                })
        );
    });

    it('asks for a second-factor code only when the challenge named otp, and sends it beside the password', () => {
        reauth.mockResolvedValue(undefined);
        const wrapper = mountDialog();
        const stepUp = useReauthPromptStore().requestStepUp(['otp']);

        return settled(wrapper).then(() =>
            wrapper
                .get('[data-test="reauth-dialog-password"] input')
                .setValue('correct horse')
                .then(() => {
                    // The code is required: with only the password the submit stays disabled.
                    expect(
                        wrapper.get('[data-test="reauth-dialog-submit"]').attributes('disabled')
                    ).toBeDefined();
                    return wrapper.get('[data-test="reauth-dialog-otp"] input').setValue('123456');
                })
                .then(() => wrapper.get('[data-test="reauth-dialog-submit"]').trigger('click'))
                .then(() => {
                    expect(reauth).toHaveBeenCalledWith({
                        method: 'password',
                        password: 'correct horse',
                        otp: '123456'
                    });
                    return expect(stepUp).resolves.toBeUndefined();
                })
        );
    });

    it('shows no code field for a challenge that asked for recency alone', () => {
        const wrapper = mountDialog();
        // The prompt's outcome is not what this case checks; a cancel rejects it, so catch.
        useReauthPromptStore()
            .requestStepUp()
            .catch(() => undefined);

        return settled(wrapper).then(() => {
            expect(wrapper.find('[data-test="reauth-dialog-otp"]').exists()).toBe(false);
        });
    });

    it('rejects the pending step-up when canceled, instead of leaving it hanging', () => {
        const wrapper = mountDialog();
        const stepUp = useReauthPromptStore().requestStepUp();

        return nextRenderTick(wrapper)
            .then(() => wrapper.get('[data-test="reauth-dialog-cancel"]').trigger('click'))
            .then(() => expect(stepUp).rejects.toThrow('REAUTH_CANCELED'));
    });
});

/** Opens the prompt for an account the server says can only use the mailed code. */
const openForEmail = () => {
    reauthMethods.mockResolvedValue(['email']);
    const wrapper = mountDialog();
    const stepUp = useReauthPromptStore().requestStepUp();
    return nextRenderTick(wrapper)
        .then(() => nextRenderTick(wrapper))
        .then(() => ({ wrapper, stepUp }));
};

describe('ReauthDialog — an account with no password', () => {
    it('offers the code flow, not a password field', () =>
        openForEmail().then(({ wrapper }) => {
            expect(wrapper.find('[data-test="reauth-dialog-password"]').exists()).toBe(false);
            expect(wrapper.find('[data-test="reauth-dialog-send"]').exists()).toBe(true);
            expect(wrapper.find('[data-test="reauth-dialog-code"]').exists()).toBe(true);
        }));

    it('sends the code, then counts the server’s cooldown down on the button', () => {
        sendReauthCode.mockResolvedValue(30);

        return openForEmail().then(({ wrapper }) =>
            wrapper
                .get('[data-test="reauth-dialog-send"]')
                .trigger('click')
                .then(() => nextRenderTick(wrapper))
                .then(() => {
                    expect(sendReauthCode).toHaveBeenCalledOnce();
                    expect(wrapper.find('[data-test="reauth-dialog-sent"]').exists()).toBe(true);
                    expect(
                        wrapper.get('[data-test="reauth-dialog-send"]').attributes('disabled')
                    ).toBeDefined();
                    expect(wrapper.get('[data-test="reauth-dialog-send"]').text()).toContain('30');
                })
        );
    });

    it('sends one code however often the button is pressed', () => {
        sendReauthCode.mockReturnValue(new Promise(() => undefined));

        return openForEmail().then(({ wrapper }) => {
            const send = wrapper.get('[data-test="reauth-dialog-send"]');
            return send
                .trigger('click')
                .then(() => send.trigger('click'))
                .then(() => expect(sendReauthCode).toHaveBeenCalledOnce());
        });
    });

    it('starts the countdown from a 429’s own number when the send is refused', () => {
        sendReauthCode.mockRejectedValue({ status: 429, retryAfter: 12, message: 'Too soon' });

        return openForEmail().then(({ wrapper }) =>
            wrapper
                .get('[data-test="reauth-dialog-send"]')
                .trigger('click')
                .then(() => nextRenderTick(wrapper))
                .then(() => {
                    expect(wrapper.get('[data-test="reauth-dialog-send"]').text()).toContain('12');
                    expect(wrapper.text()).toContain('Too soon');
                })
        );
    });

    it('resolves the step-up with the tagged email body once the code is typed', () => {
        reauth.mockResolvedValue(undefined);

        return openForEmail().then(({ wrapper, stepUp }) =>
            wrapper
                .get('[data-test="reauth-dialog-code"] input')
                .setValue('123456')
                .then(() => wrapper.get('[data-test="reauth-dialog-submit"]').trigger('click'))
                .then(() => {
                    expect(reauth).toHaveBeenCalledWith({ method: 'email', code: '123456' });
                    return expect(stepUp).resolves.toBeUndefined();
                })
        );
    });

    it('says the code is wrong, not the password, on a 422', () => {
        reauth.mockRejectedValue({ status: 422 });

        return openForEmail().then(({ wrapper }) =>
            wrapper
                .get('[data-test="reauth-dialog-code"] input')
                .setValue('000000')
                .then(() => wrapper.get('[data-test="reauth-dialog-submit"]').trigger('click'))
                .then(() => nextRenderTick(wrapper))
                .then(() => {
                    expect(wrapper.text()).toContain('That code is not right');
                    expect(wrapper.text()).not.toContain('password is not right');
                })
        );
    });

    it('shows a dead end when the server offers no method', () => {
        reauthMethods.mockResolvedValue([]);
        const wrapper = mountDialog();
        // The prompt's outcome is not what this case checks; a cancel rejects it, so catch.
        useReauthPromptStore()
            .requestStepUp()
            .catch(() => undefined);

        return nextRenderTick(wrapper)
            .then(() => nextRenderTick(wrapper))
            .then(() => {
                expect(wrapper.find('[data-test="reauth-dialog-no-method"]').exists()).toBe(true);
                expect(wrapper.find('[data-test="reauth-dialog-password"]').exists()).toBe(false);
            });
    });
});

/** The status of an account whose armed factor mails its code. */
const EMAIL_ARMED = {
    enabled: true,
    methods: [{ method: 'email', delivers: true }],
    available: [],
    backupCodesRemaining: 3
};

/** Opens a password prompt that asks for a second-factor code too. */
const openForOtp = () => {
    const wrapper = mountDialog();
    const stepUp = useReauthPromptStore().requestStepUp(['otp']);
    // A cancel rejects it; the cases below that cancel on purpose read the outcome themselves.
    stepUp.catch(() => undefined);
    return settled(wrapper).then(() => ({ wrapper, stepUp }));
};

describe('ReauthDialog — the second-factor field', () => {
    it('switches the input between the number pad and plain text with the backup-code switch', () =>
        openForOtp().then(({ wrapper }) => {
            const input = () => wrapper.get('[data-test="reauth-dialog-otp"] input');
            expect(input().attributes('inputmode')).toBe('numeric');

            return wrapper
                .get('[data-test="reauth-dialog-backup-switch"] input')
                .setValue(true)
                .then(() => {
                    expect(input().attributes('inputmode')).toBe('text');
                });
        }));

    it('offers "Email me a code" only to an armed emailed code, and only once a password is typed', () => {
        twoFactorStatus.value = EMAIL_ARMED;

        return openForOtp().then(({ wrapper }) => {
            const button = () => wrapper.get('[data-test="reauth-dialog-email-code"]');
            expect(button().attributes('disabled')).toBeDefined();

            return wrapper
                .get('[data-test="reauth-dialog-password"] input')
                .setValue('correct horse')
                .then(() => {
                    expect(button().attributes('disabled')).toBeUndefined();
                });
        });
    });

    it('offers no button to an app-only account, nor while the emailed code is switched off', () => {
        twoFactorStatus.value = {
            ...EMAIL_ARMED,
            methods: [{ method: 'totp', delivers: false }]
        };

        return openForOtp()
            .then(({ wrapper }) => {
                expect(wrapper.find('[data-test="reauth-dialog-email-code"]').exists()).toBe(false);
                twoFactorStatus.value = { ...EMAIL_ARMED, factorsOff: true };
                return nextRenderTick(wrapper).then(() => wrapper);
            })
            .then((wrapper) => {
                expect(wrapper.find('[data-test="reauth-dialog-email-code"]').exists()).toBe(false);
            });
    });

    it('proves the password alone first, then mails the code', () => {
        twoFactorStatus.value = EMAIL_ARMED;
        reauth.mockResolvedValue(undefined);

        return openForOtp().then(({ wrapper }) =>
            wrapper
                .get('[data-test="reauth-dialog-password"] input')
                .setValue('correct horse')
                .then(() => wrapper.get('[data-test="reauth-dialog-email-code"]').trigger('click'))
                .then(() => nextRenderTick(wrapper))
                .then(() => {
                    expect(reauth).toHaveBeenCalledWith({
                        method: 'password',
                        password: 'correct horse'
                    });
                    expect(sendMethodCode).toHaveBeenCalledWith('email');
                    // The password stays for the final Confirm.
                    expect(
                        (
                            wrapper.get('[data-test="reauth-dialog-password"] input')
                                .element as HTMLInputElement
                        ).value
                    ).toBe('correct horse');
                })
        );
    });

    it('sends no mail when the prompt was canceled before the password proof answered', () => {
        twoFactorStatus.value = EMAIL_ARMED;
        let answer!: () => void;
        reauth.mockReturnValue(
            new Promise<void>((resolve) => {
                answer = resolve;
            })
        );

        return openForOtp().then(({ wrapper }) =>
            wrapper
                .get('[data-test="reauth-dialog-password"] input')
                .setValue('correct horse')
                .then(() => wrapper.get('[data-test="reauth-dialog-email-code"]').trigger('click'))
                .then(() => wrapper.get('[data-test="reauth-dialog-cancel"]').trigger('click'))
                .then(() => {
                    answer();
                    return nextRenderTick(wrapper);
                })
                .then(() => {
                    expect(sendMethodCode).not.toHaveBeenCalled();
                })
        );
    });

    it('sends no mail when the viewer changed while the password proof was out, even if a prompt is open again', () => {
        twoFactorStatus.value = EMAIL_ARMED;
        let answer!: () => void;
        reauth.mockReturnValue(
            new Promise<void>((resolve) => {
                answer = resolve;
            })
        );
        const session = useSessionStore();
        session.setViewer({ id: 'A', email: 'a@x.test' });

        return openForOtp().then(({ wrapper }) =>
            wrapper
                .get('[data-test="reauth-dialog-password"] input')
                .setValue('correct horse')
                .then(() => wrapper.get('[data-test="reauth-dialog-email-code"]').trigger('click'))
                .then(() => {
                    // A leaves, so the prompt closes; B's own challenge opens the next one.
                    session.setViewer({ id: 'B', email: 'b@x.test' });
                    return nextRenderTick(wrapper);
                })
                .then(() => {
                    useReauthPromptStore()
                        .requestStepUp(['otp'])
                        .catch(() => undefined);
                    return settled(wrapper);
                })
                .then(() => {
                    answer();
                    return nextRenderTick(wrapper);
                })
                .then(() => {
                    expect(useReauthPromptStore().isOpen).toBe(true);
                    expect(sendMethodCode).not.toHaveBeenCalled();
                })
        );
    });

    it('disables the button for as long as a 429 says, so it is not hammered', () => {
        twoFactorStatus.value = EMAIL_ARMED;
        reauth.mockRejectedValue({
            status: 429,
            errors: [{ code: 'RATE_LIMITED', details: { retryAfter: 90 } }]
        });

        return openForOtp().then(({ wrapper }) =>
            wrapper
                .get('[data-test="reauth-dialog-password"] input')
                .setValue('correct horse')
                .then(() => wrapper.get('[data-test="reauth-dialog-email-code"]').trigger('click'))
                .then(() => nextRenderTick(wrapper))
                .then(() => {
                    expect(sendMethodCode).not.toHaveBeenCalled();
                    expect(
                        wrapper.get('[data-test="reauth-dialog-email-code"]').attributes('disabled')
                    ).toBeDefined();
                })
        );
    });

    it('turns the backup-code switch on when the server says the factors are off', () => {
        reauth.mockRejectedValue({
            status: 422,
            errors: [{ code: 'TWO_FACTOR_FACTORS_OFF', message: 'Use a backup code.' }]
        });

        return openForOtp().then(({ wrapper }) =>
            wrapper
                .get('[data-test="reauth-dialog-password"] input')
                .setValue('correct horse')
                .then(() => wrapper.get('[data-test="reauth-dialog-otp"] input').setValue('123456'))
                .then(() => wrapper.get('[data-test="reauth-dialog-submit"]').trigger('click'))
                .then(() => nextRenderTick(wrapper))
                .then(() => {
                    expect(
                        wrapper.get('[data-test="reauth-dialog-otp"] input').attributes('inputmode')
                    ).toBe('text');
                })
        );
    });

    it('greys the submit while the account lock runs, after a 429 on the code', () => {
        reauth.mockRejectedValue({
            status: 429,
            errors: [{ code: 'RATE_LIMITED', details: { retryAfter: 600 } }]
        });

        return openForOtp().then(({ wrapper }) =>
            wrapper
                .get('[data-test="reauth-dialog-password"] input')
                .setValue('correct horse')
                .then(() => wrapper.get('[data-test="reauth-dialog-otp"] input').setValue('123456'))
                .then(() => wrapper.get('[data-test="reauth-dialog-submit"]').trigger('click'))
                .then(() => nextRenderTick(wrapper))
                .then(() =>
                    wrapper
                        .get('[data-test="reauth-dialog-password"] input')
                        .setValue('correct horse')
                )
                .then(() => wrapper.get('[data-test="reauth-dialog-otp"] input').setValue('123456'))
                .then(() => {
                    expect(
                        wrapper.get('[data-test="reauth-dialog-submit"]').attributes('disabled')
                    ).toBeDefined();
                })
        );
    });
});

describe('ReauthDialog — an account with no password and a second factor', () => {
    it('shows the hint instead of an "Email me a code" it cannot honour', () => {
        twoFactorStatus.value = EMAIL_ARMED;
        reauthMethods.mockResolvedValue(['email']);
        const wrapper = mountDialog();
        useReauthPromptStore()
            .requestStepUp(['otp'])
            .catch(() => undefined);

        return settled(wrapper).then(() => {
            expect(wrapper.find('[data-test="reauth-dialog-no-password-hint"]').exists()).toBe(
                true
            );
            expect(wrapper.find('[data-test="reauth-dialog-email-code"]').exists()).toBe(false);
        });
    });
});
