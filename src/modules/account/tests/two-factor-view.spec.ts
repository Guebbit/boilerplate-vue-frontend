/**
 * @module
 * Mounts the real `ProfileTwoFactor.vue`/`TwoFactorEnroll.vue` pair: the "never park a secret
 * in a store" fix. The TOTP secret and the one-time backup codes must render from a component-
 * local ref fed by the setup/confirm call's own response — never from `useAccountTwoFactorStore()`, which
 * `two-factor-store.spec.ts` already pins as holding neither field. Every assertion reads off
 * `document.body`: Vuetify's `v-dialog` teleports its content there, same as
 * `webhook-create-view.spec.ts`'s own secret-reveal modal.
 */
import { describe, expect, it, beforeEach, vi } from 'vitest';
import { flushPromises, mount } from '@vue/test-utils';
import { orvalMutator } from '@/infrastructure/http';
import { createPinia, setActivePinia } from 'pinia';
import ProfileTwoFactor from '../components/ProfileTwoFactor.vue';
import { i18n, loadLocale } from '@/i18n';
import vuetify from '@/ui/vuetify';
import { wireModulesIntoCore } from '../../../../tests/support/unit/wire-modules.ts';
import { accountView } from '../../../../tests/support/unit/account-view.ts';
import { parseOrvalFixture } from '../../../../tests/support/unit/orval-fixture-schema.ts';
import { aProblem } from '../../../../tests/support/unit/fixtures.ts';

wireModulesIntoCore();

/**
 * The re-enroll and regenerate confirmations go through the global dialog queue, which needs
 * `DialogHost.vue` mounted to answer for real — this suite is about the secret's storage, not
 * that plumbing, so the confirm is stubbed to always accept (same as `user-target-view.spec.ts`).
 */
vi.mock('@/ui/dialog.ts', () => ({
    useDialogStore: () => ({ confirm: () => Promise.resolve(true) })
}));

/**
 * The three seams of the backup-codes screen, replaced by spies: the clipboard, the file save and
 * the leave guard (which needs a router this suite does not mount).
 */
const { copySpy, saveSpy, guardSpy } = vi.hoisted(() => ({
    copySpy: vi.fn(),
    saveSpy: vi.fn(),
    guardSpy: vi.fn()
}));

vi.mock('@/ui/composables/use-copy-to-clipboard.ts', () => ({ useCopyToClipboard: () => copySpy }));
vi.mock('@/infrastructure/http/download.ts', () => ({ saveDownload: saveSpy }));
vi.mock('@/ui/composables/use-leave-guard.ts', () => ({ useLeaveGuard: guardSpy }));

/** Canned response per `METHOD /url` key, set by each test before it acts. */
let responses: Record<string, unknown>;

vi.mock('@/infrastructure/http', () => ({
    orvalMutator: vi.fn((config: { url: string; method: string }) => {
        const key = `${config.method?.toUpperCase()} ${config.url}`;
        const entry = responses[key];
        return typeof entry === 'object' && entry !== null && '__reject' in entry
            ? // eslint-disable-next-line @typescript-eslint/prefer-promise-reject-errors -- simulating the API's own reject envelope, a plain object, exactly as `onResponseReject` produces it
              Promise.reject(entry.__reject)
            : Promise.resolve(parseOrvalFixture(config.method, config.url, entry));
    })
}));

/**
 * Holds the next transport call open until released.
 *
 * @returns The release function.
 */
const holdNextCall = () => {
    const { promise, resolve } = Promise.withResolvers<undefined>();
    const send = vi.mocked(orvalMutator).getMockImplementation()!;
    vi.mocked(orvalMutator).mockImplementationOnce((config, options) =>
        promise.then(() => send(config, options))
    );
    return () => resolve(undefined);
};

/** How many requests went to a URL ending this way. */
const sentTo = (ending: string) =>
    vi
        .mocked(orvalMutator)
        .mock.calls.filter((call) => (call[0] as { url: string }).url.endsWith(ending)).length;

/** The element with this `data-test`, wherever a dialog teleported it. */
const byTestId = (id: string) =>
    document.body.querySelector<HTMLButtonElement>(`[data-test=${id}]`)!;

/** Presses Enter in the field with this `data-test`: it submits the form around it. */
const pressEnter = (id: string) => {
    byTestId(id)
        .closest('form')!
        .dispatchEvent(new Event('submit', { cancelable: true }));
    return flushPromises();
};

/** Types a six-digit code into the field with this `data-test`. */
const typeCode = (id: string) => {
    const input = byTestId(id).querySelector('input')!;
    input.value = '123456';
    input.dispatchEvent(new Event('input'));
    return flushPromises();
};

/**
 * A device method armed with an `enrolledAt`, the shape `GET /account/2fa`'s `methods` needs.
 */
const ARMED_TOTP = { method: 'totp', delivers: false, enrolledAt: '2026-01-01T00:00:00Z' };

/**
 * Mounts the panel with a fresh Pinia, attached to `document.body` so a `v-dialog`'s teleported
 * content is reachable, and the given `GET /account/2fa` answer.
 *
 * @param status - What `GET /account/2fa` answers on mount and on every refetch.
 */
const mountPanel = (status: Record<string, unknown>) => {
    setActivePinia(createPinia());
    // `GET /account`: every 2FA write reads the profile again, its record having changed.
    responses = {
        'GET /account/2fa': status,
        'GET /account': accountView({
            id: 'u1',
            username: 'ada',
            email: 'ada@example.com',
            role: 'customer'
        })
    };
    return mount(ProfileTwoFactor, {
        attachTo: document.body,
        global: { plugins: [vuetify, i18n] }
    });
};

beforeEach(() => {
    document.body.replaceChildren();
    return loadLocale('en');
});

describe('ProfileTwoFactor + TwoFactorEnroll: the TOTP secret', () => {
    it('renders the freshly-issued secret straight from the setup response, not from the store', () => {
        const wrapper = mountPanel({
            enabled: false,
            methods: [],
            available: [{ method: 'totp', delivers: false, enrollable: true }],
            backupCodesRemaining: 0
        });

        return flushPromises()
            .then(() => {
                responses['POST /account/2fa/methods/totp/setup'] = {
                    method: 'totp',
                    delivers: false,
                    secret: 'JBSWY3DPEHPK3PXP',
                    otpauthUri: 'otpauth://totp/x'
                };
                return wrapper.get('[data-test=two-factor-add-totp]').trigger('click');
            })
            .then(flushPromises)
            .then(() => {
                expect(document.body.textContent).toContain('JBSWY3DPEHPK3PXP');
            });
    });

    it('confirming the FIRST factor reveals the backup codes from the confirm response, then discards them on Done', () => {
        const wrapper = mountPanel({
            enabled: false,
            methods: [],
            available: [{ method: 'totp', delivers: false, enrollable: true }],
            backupCodesRemaining: 0
        });

        return flushPromises()
            .then(() => {
                responses['POST /account/2fa/methods/totp/setup'] = {
                    method: 'totp',
                    delivers: false,
                    secret: 'JBSWY3DPEHPK3PXP',
                    otpauthUri: 'otpauth://totp/x'
                };
                return document.body
                    .querySelector<HTMLButtonElement>('[data-test=two-factor-add-totp]')
                    ?.click();
            })
            .then(flushPromises)
            .then(() => {
                responses['POST /account/2fa/methods/totp/confirm'] = {
                    method: 'totp',
                    backupCodes: ['aaa-111', 'bbb-222'],
                    backupCodesRemaining: 10
                };
                responses['GET /account/2fa'] = {
                    enabled: true,
                    methods: [ARMED_TOTP],
                    available: [],
                    backupCodesRemaining: 10
                };
                const codeInput = document.body.querySelector<HTMLInputElement>(
                    '[data-test=two-factor-enroll-code] input'
                );
                codeInput!.value = '123456';
                return codeInput?.dispatchEvent(new Event('input'));
            })
            .then(flushPromises)
            .then(() =>
                document.body
                    .querySelector<HTMLButtonElement>('[data-test=two-factor-enroll-confirm]')
                    ?.click()
            )
            .then(flushPromises)
            .then(() => {
                // The enroll dialog closed; the backup codes came along with it, not off the store.
                expect(document.body.querySelector('[data-test=two-factor-enroll]')).toBeNull();
                const codes = document.body.querySelector('[data-test=backup-codes-list]');
                expect(codes?.textContent).toContain('aaa-111');
                expect(codes?.textContent).toContain('bbb-222');

                document.body
                    .querySelector<HTMLInputElement>('[data-test=backup-codes-confirm-saved] input')
                    ?.click();
            })
            .then(flushPromises)
            .then(() =>
                document.body
                    .querySelector<HTMLButtonElement>('[data-test=backup-codes-continue]')
                    ?.click()
            )
            .then(flushPromises)
            .then(() => {
                expect(
                    document.body.querySelector('[data-test=two-factor-backup-codes]')
                ).toBeNull();
                // The button that opened the flow is gone: the panel's heading takes the focus.
                expect(document.activeElement).toBe(wrapper.get('h2').element);
            });
    });
});

describe('ProfileTwoFactor: regenerating backup codes', () => {
    it('reveals the fresh codes from the regenerate response, sourced locally', () => {
        const wrapper = mountPanel({
            enabled: true,
            methods: [ARMED_TOTP],
            available: [],
            backupCodesRemaining: 3
        });

        return flushPromises()
            .then(() =>
                document.body
                    .querySelector<HTMLButtonElement>('[data-test=two-factor-regenerate-codes]')
                    ?.click()
            )
            .then(flushPromises)
            .then(() => {
                responses['POST /account/2fa/backup-codes'] = {
                    backupCodes: ['ccc-333', 'ddd-444'],
                    backupCodesRemaining: 10
                };
                responses['GET /account/2fa'] = {
                    enabled: true,
                    methods: [ARMED_TOTP],
                    available: [],
                    backupCodesRemaining: 10
                };
                const codeInput = document.body.querySelector<HTMLInputElement>(
                    '[data-test=two-factor-code-prompt-input] input'
                );
                codeInput!.value = '123456';
                return codeInput?.dispatchEvent(new Event('input'));
            })
            .then(flushPromises)
            .then(() =>
                document.body
                    .querySelector<HTMLButtonElement>('[data-test=two-factor-code-prompt-submit]')
                    ?.click()
            )
            .then(flushPromises)
            .then(() => {
                const codes = document.body.querySelector('[data-test=backup-codes-list]');
                expect(codes?.textContent).toContain('ccc-333');

                document.body
                    .querySelector<HTMLInputElement>('[data-test=backup-codes-confirm-saved] input')
                    ?.click();
            })
            .then(flushPromises)
            .then(() => byTestId('backup-codes-continue').click())
            .then(flushPromises)
            .then(() => {
                // The code prompt that asked for them is gone: the panel's heading takes the focus.
                expect(document.activeElement).toBe(wrapper.get('h2').element);
            });
    });
});

describe('ProfileTwoFactor: replacing an armed method', () => {
    it('names the method on the replace button, not a bare "Add"', () => {
        const wrapper = mountPanel({
            enabled: true,
            methods: [ARMED_TOTP],
            available: [],
            backupCodesRemaining: 3
        });

        return flushPromises().then(() => {
            const button = wrapper.get('[data-test=two-factor-replace-totp]').text();
            expect(button).toMatch(/^Replace\b/);
            expect(button).not.toBe('Add');
        });
    });

    it('a canceled replace keeps listing the app, which stays armed until the new one is confirmed', () => {
        const wrapper = mountPanel({
            enabled: true,
            methods: [ARMED_TOTP],
            available: [],
            backupCodesRemaining: 3
        });

        return flushPromises()
            .then(() => {
                // The new secret waits beside the old one: the server still lists the app as armed.
                responses['POST /account/2fa/methods/totp/setup'] = {
                    method: 'totp',
                    delivers: false,
                    secret: 'JBSWY3DPEHPK3PXP',
                    otpauthUri: 'otpauth://totp/x'
                };
                return wrapper.get('[data-test=two-factor-replace-totp]').trigger('click');
            })
            .then(flushPromises)
            .then(() => submitPromptCode('123456'))
            .then(() =>
                document.body
                    .querySelector<HTMLButtonElement>('[data-test=two-factor-enroll-cancel]')
                    ?.click()
            )
            .then(flushPromises)
            .then(() => {
                expect(wrapper.find('[data-test=two-factor-armed]').exists()).toBe(true);
                expect(wrapper.find('[data-test=two-factor-replace-totp]').exists()).toBe(true);
            });
    });

    it('offers no Replace on an armed email: its code goes to the same address either way', () => {
        const wrapper = mountPanel({
            enabled: true,
            methods: [{ method: 'email', delivers: true, enrolledAt: '2026-01-01T00:00:00Z' }],
            available: [],
            backupCodesRemaining: 3
        });

        return flushPromises().then(() => {
            expect(wrapper.find('[data-test=two-factor-replace-email]').exists()).toBe(false);
            expect(wrapper.find('[data-test=two-factor-remove-email]').exists()).toBe(true);
        });
    });
});

/**
 * Types a code into the open shared code prompt and submits it.
 *
 * @param code - what to type
 */
const submitPromptCode = (code: string) => {
    const input = document.body.querySelector<HTMLInputElement>(
        '[data-test=two-factor-code-prompt-input] input'
    );
    input!.value = code;
    input?.dispatchEvent(new Event('input'));
    return flushPromises()
        .then(() =>
            document.body
                .querySelector<HTMLButtonElement>('[data-test=two-factor-code-prompt-submit]')
                ?.click()
        )
        .then(flushPromises);
};

/** The bodies every `setup` call carried, oldest first. */
const setupBodies = () =>
    vi
        .mocked(orvalMutator)
        .mock.calls.map((call) => call[0] as { url: string; data?: unknown })
        .filter((config) => config.url.endsWith('/setup'))
        .map((config) => config.data);

describe('ProfileTwoFactor: changing factors needs a factor', () => {
    beforeEach(() => {
        vi.mocked(orvalMutator).mockClear();
    });

    it('the account’s FIRST factor opens its dialog straight away, asking for no code', () => {
        const wrapper = mountPanel({
            enabled: false,
            methods: [],
            available: [{ method: 'totp', delivers: false, enrollable: true }],
            backupCodesRemaining: 0
        });
        responses['POST /account/2fa/methods/totp/setup'] = {
            method: 'totp',
            delivers: false,
            secret: 'JBSWY3DPEHPK3PXP',
            otpauthUri: 'otpauth://totp/x'
        };

        return flushPromises()
            .then(() => wrapper.get('[data-test=two-factor-add-totp]').trigger('click'))
            .then(flushPromises)
            .then(() => {
                expect(
                    document.body.querySelector('[data-test=two-factor-code-prompt-input]')
                ).toBeNull();
                expect(setupBodies()).toEqual([undefined]);
            });
    });

    it('a replace asks for a code first, and starts the setup only with it', () => {
        const wrapper = mountPanel({
            enabled: true,
            methods: [ARMED_TOTP],
            available: [],
            backupCodesRemaining: 3
        });
        responses['POST /account/2fa/methods/totp/setup'] = {
            method: 'totp',
            delivers: false,
            secret: 'JBSWY3DPEHPK3PXP',
            otpauthUri: 'otpauth://totp/x'
        };

        return flushPromises()
            .then(() => wrapper.get('[data-test=two-factor-replace-totp]').trigger('click'))
            .then(flushPromises)
            .then(() => {
                expect(setupBodies()).toEqual([]);
                return submitPromptCode('123456');
            })
            .then(() => {
                expect(setupBodies()).toEqual([{ code: '123456' }]);
                // The dialog opened on the answer the prompt obtained: no second setup.
                expect(document.body.textContent).toContain('JBSWY3DPEHPK3PXP');
            });
    });

    it('a wrong code stays in the prompt for another try, and opens no enrollment', () => {
        const wrapper = mountPanel({
            enabled: true,
            methods: [ARMED_TOTP],
            available: [],
            backupCodesRemaining: 3
        });
        responses['POST /account/2fa/methods/totp/setup'] = {
            __reject: aProblem(422, [{ code: 'VALIDATION', message: 'That code didn’t work.' }])
        };

        return flushPromises()
            .then(() => wrapper.get('[data-test=two-factor-replace-totp]').trigger('click'))
            .then(flushPromises)
            .then(() => submitPromptCode('000000'))
            .then(() => {
                expect(
                    document.body.querySelector('[data-test=two-factor-code-prompt-error]')
                        ?.textContent
                ).toContain('didn’t work');
                expect(document.body.querySelector('[data-test=two-factor-enroll]')).toBeNull();
            });
    });

    it('an account whose factor is delivered can mail itself the code the prompt asks for', () => {
        const wrapper = mountPanel({
            enabled: true,
            methods: [{ method: 'email', delivers: true, enrolledAt: '2026-01-01T00:00:00Z' }],
            available: [{ method: 'totp', delivers: false, enrollable: true }],
            backupCodesRemaining: 3
        });
        responses['POST /account/2fa/methods/email/send'] = {
            method: 'email',
            sentTo: 'a***a@example.com',
            resendAfter: 30,
            expiresAt: '2026-01-01T00:10:00.000Z'
        };

        return flushPromises()
            .then(() => wrapper.get('[data-test=two-factor-regenerate-codes]').trigger('click'))
            .then(flushPromises)
            .then(() => {
                const send = document.body.querySelector<HTMLButtonElement>(
                    '[data-test=two-factor-code-prompt-send]'
                );
                expect(send).not.toBeNull();
                send?.click();
            })
            .then(flushPromises)
            .then(() => {
                expect(
                    vi
                        .mocked(orvalMutator)
                        .mock.calls.map((call) => (call[0] as { url: string }).url)
                ).toContain('/account/2fa/methods/email/send');
            });
    });

    it('offers no send button to an account whose factor is a device', () => {
        const wrapper = mountPanel({
            enabled: true,
            methods: [ARMED_TOTP],
            available: [],
            backupCodesRemaining: 3
        });

        return flushPromises()
            .then(() => wrapper.get('[data-test=two-factor-regenerate-codes]').trigger('click'))
            .then(flushPromises)
            .then(() => {
                expect(
                    document.body.querySelector('[data-test=two-factor-code-prompt-send]')
                ).toBeNull();
            });
    });
});

describe('ProfileTwoFactor: the factors are off', () => {
    const OFF = {
        enabled: true,
        methods: [{ method: 'email', delivers: true, enrolledAt: '2026-01-01T00:00:00Z' }],
        available: [],
        backupCodesRemaining: 3,
        factorsOff: true
    };

    it('says so, and tells how to switch them back on', () => {
        const wrapper = mountPanel(OFF);

        return flushPromises().then(() => {
            expect(wrapper.get('[data-test=two-factor-factors-off]').text()).toContain(
                'backup code'
            );
        });
    });

    it('offers no "Email me a code" in the code prompt, since an emailed code would not work', () => {
        const wrapper = mountPanel(OFF);

        return flushPromises()
            .then(() => wrapper.get('[data-test=two-factor-regenerate-codes]').trigger('click'))
            .then(flushPromises)
            .then(() => {
                expect(
                    document.body.querySelector('[data-test=two-factor-code-prompt-send]')
                ).toBeNull();
            });
    });

    it('shows no warning while they are on', () => {
        const wrapper = mountPanel({ ...OFF, factorsOff: undefined });

        return flushPromises().then(() => {
            expect(wrapper.find('[data-test=two-factor-factors-off]').exists()).toBe(false);
        });
    });
});

/** Arms the first factor and lands on the codes screen; `afterConfirm` shapes the refresh. */
const reachCodes = (afterConfirm: () => void = () => undefined) => {
    mountPanel({
        enabled: false,
        methods: [],
        available: [{ method: 'totp', delivers: false, enrollable: true }],
        backupCodesRemaining: 0
    });
    return flushPromises()
        .then(() => {
            responses['POST /account/2fa/methods/totp/setup'] = {
                method: 'totp',
                delivers: false,
                secret: 'JBSWY3DPEHPK3PXP',
                otpauthUri: 'otpauth://totp/x'
            };
            return document.body
                .querySelector<HTMLButtonElement>('[data-test=two-factor-add-totp]')
                ?.click();
        })
        .then(flushPromises)
        .then(() => {
            responses['POST /account/2fa/methods/totp/confirm'] = {
                method: 'totp',
                backupCodes: ['aaa-111', 'bbb-222'],
                backupCodesRemaining: 10
            };
            afterConfirm();
            const codeInput = document.body.querySelector<HTMLInputElement>(
                '[data-test=two-factor-enroll-code] input'
            );
            codeInput!.value = '123456';
            return codeInput?.dispatchEvent(new Event('input'));
        })
        .then(flushPromises)
        .then(() =>
            document.body
                .querySelector<HTMLButtonElement>('[data-test=two-factor-enroll-confirm]')
                ?.click()
        )
        .then(flushPromises);
};

describe('TwoFactorBackupCodes: keeping the codes', () => {
    beforeEach(() => {
        copySpy.mockClear();
        saveSpy.mockClear();
        guardSpy.mockClear();
    });

    it('still shows the codes when the refresh after the confirm fails: 2FA is on, the codes must not vanish', () =>
        reachCodes(() => {
            responses['GET /account/2fa'] = {
                __reject: aProblem(500, [{ code: 'INTERNAL_SERVER_ERROR', message: 'Down.' }])
            };
        }).then(() => {
            expect(
                document.body.querySelector('[data-test=backup-codes-list]')?.textContent
            ).toContain('aaa-111');
        }));

    it('copies every code, one per line', () =>
        reachCodes().then(() => {
            document.body
                .querySelector<HTMLButtonElement>('[data-test=backup-codes-copy]')
                ?.click();

            expect(copySpy).toHaveBeenCalledWith('aaa-111\nbbb-222');
        }));

    it('downloads the codes as one text file, named for this site and the day', () =>
        reachCodes().then(async () => {
            document.body
                .querySelector<HTMLButtonElement>('[data-test=backup-codes-download]')
                ?.click();

            const file = saveSpy.mock.calls[0]?.[0] as File;
            expect(file).toBeInstanceOf(File);
            expect(file.name).toMatch(/^backup-codes-.+-\d{4}-\d{2}-\d{2}\.txt$/);
            expect(await file.text()).toBe('aaa-111\nbbb-222\n');
        }));

    it('guards the leave with its own words while the codes are unconfirmed, and not after the tick', () =>
        reachCodes()
            .then(() => {
                const call = guardSpy.mock.calls[0] as [
                    { value: boolean },
                    () => boolean,
                    undefined,
                    { title: string; message: string }
                ];
                const isDirty = call[0];
                const words = call[3];
                expect(isDirty.value).toBe(true);
                expect(words.title).toBe('Leave without saving your codes?');
                expect(words.message).toContain('never shown again');

                document.body
                    .querySelector<HTMLInputElement>('[data-test=backup-codes-confirm-saved] input')
                    ?.click();
                return flushPromises().then(() => isDirty.value);
            })
            .then((dirtyAfterTick) => {
                expect(dirtyAfterTick).toBe(false);
            }));
});

/** The "add a second step" window of an account with no factor, its first request held. */
const openFirstEnrolment = () => {
    const wrapper = mountPanel({
        enabled: false,
        methods: [],
        available: [{ method: 'totp', delivers: false, enrollable: true }],
        backupCodesRemaining: 0
    });
    responses['POST /account/2fa/methods/totp/setup'] = {
        method: 'totp',
        delivers: false,
        secret: 'JBSWY3DPEHPK3PXP',
        otpauthUri: 'otpauth://totp/x'
    };
    return flushPromises().then(() => {
        const release = holdNextCall();
        byTestId('two-factor-add-totp').click();
        return flushPromises().then(() => ({ wrapper, release }));
    });
};

/** The code question of an account with the given factor armed, opened by "new codes". */
const openCodeQuestion = (armed: Record<string, unknown>) => {
    mountPanel({
        enabled: true,
        methods: [armed],
        available: [],
        backupCodesRemaining: 3
    });
    responses['POST /account/2fa/backup-codes'] = {
        backupCodes: ['ccc-333'],
        backupCodesRemaining: 1
    };
    return flushPromises()
        .then(() => {
            byTestId('two-factor-regenerate-codes').click();
            return flushPromises();
        })
        .then(() => typeCode('two-factor-code-prompt-input'));
};

describe('A window that sends something waits for the answer', () => {
    beforeEach(() => {
        vi.mocked(orvalMutator).mockClear();
    });

    it('cannot be cancelled while its first request is out', () =>
        openFirstEnrolment().then(({ release }) => {
            expect(byTestId('two-factor-enroll-cancel').disabled).toBe(true);

            release();
            return flushPromises().then(() => {
                expect(byTestId('two-factor-enroll-cancel').disabled).toBe(false);
            });
        }));

    it('cannot be cancelled, or sent twice by Enter, while its code is checked', () =>
        openFirstEnrolment().then(({ release }) => {
            release();
            return flushPromises()
                .then(() => typeCode('two-factor-enroll-code'))
                .then(() => {
                    responses['POST /account/2fa/methods/totp/confirm'] = { method: 'totp' };
                    holdNextCall();
                    return pressEnter('two-factor-enroll-code');
                })
                .then(() => pressEnter('two-factor-enroll-code'))
                .then(() => {
                    expect(byTestId('two-factor-enroll-cancel').disabled).toBe(true);
                    expect(sentTo('/confirm')).toBe(1);
                });
        }));

    it('keeps the code question up, and sends it once, while its code is checked', () =>
        openCodeQuestion(ARMED_TOTP)
            .then(() => {
                holdNextCall();
                return pressEnter('two-factor-code-prompt-input');
            })
            .then(() => pressEnter('two-factor-code-prompt-input'))
            .then(() => {
                expect(sentTo('/backup-codes')).toBe(1);
                expect(byTestId('two-factor-code-prompt-cancel').disabled).toBe(true);
            }));

    it('mails no code while the typed one is checked', () =>
        openCodeQuestion({ method: 'email', delivers: true, enrolledAt: '2026-01-01T00:00:00Z' })
            .then(() => {
                expect(byTestId('two-factor-code-prompt-send').disabled).toBe(false);
                holdNextCall();
                return pressEnter('two-factor-code-prompt-input');
            })
            .then(() => {
                expect(byTestId('two-factor-code-prompt-send').disabled).toBe(true);
            }));

    it('keeps the code question up while a code is being mailed for it', () =>
        openCodeQuestion({ method: 'email', delivers: true, enrolledAt: '2026-01-01T00:00:00Z' })
            .then(() => {
                holdNextCall();
                byTestId('two-factor-code-prompt-send').click();
                return flushPromises();
            })
            .then(() => pressEnter('two-factor-code-prompt-input'))
            .then(() => {
                expect(sentTo('/backup-codes')).toBe(0);
                expect(byTestId('two-factor-code-prompt-cancel').disabled).toBe(true);
            }));
});
