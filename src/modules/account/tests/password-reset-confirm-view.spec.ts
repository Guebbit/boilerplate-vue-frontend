/**
 * @module
 * Mounts the real password-reset confirm page in both modes. The Terms box is the point: always
 * there, unticked, on the setup page; on the reset page only after the API answers 422 naming
 * `termsAccepted`. The tick is sent only while the box is shown. `confirmPasswordReset` is spied
 * at the auth store.
 */
import { describe, expect, it, beforeEach, vi } from 'vitest';
import { flushPromises, mount } from '@vue/test-utils';
import { createPinia, setActivePinia } from 'pinia';
import { createRouter, createMemoryHistory, RouterView } from 'vue-router';
import PasswordResetConfirm from '../views/PasswordResetConfirm.vue';
import { useAccountAuthStore } from '../stores/auth.ts';
import { i18n, loadLocale } from '@/i18n';
import vuetify from '@/ui/vuetify';
import { collectModuleRoutes } from '@/kernel/registry';
import { enabledModules } from '@/modules';
import { wireModulesIntoCore } from '../../../../tests/support/unit/wire-modules.ts';
import { aProblem } from '../../../../tests/support/unit/fixtures.ts';

wireModulesIntoCore();

/**
 * A password the shared composition rule accepts.
 */
const VALID_PASSWORD = 'Str0ng!Passw0rd';

/**
 * The real app router: the page links to login and the Terms through it.
 */
const router = createRouter({
    history: createMemoryHistory(),
    routes: [
        { path: '/:locale', component: RouterView, children: collectModuleRoutes(enabledModules) }
    ]
});

/**
 * Mounts the page in `mode` with the store call spied BEFORE mount.
 *
 * @param mode - which door the visitor came through
 * @returns The wrapper and the spy each case configures.
 */
const mountPage = (mode: 'reset' | 'setup') => {
    const confirm = vi.spyOn(useAccountAuthStore(), 'confirmPasswordReset');
    const wrapper = mount(PasswordResetConfirm, {
        props: { mode },
        global: {
            plugins: [router, vuetify, i18n],
            // The Terms and Privacy pages belong to another module this router does not carry.
            stubs: { RouterLink: { template: '<a><slot /></a>' } }
        }
    });
    return { wrapper, confirm };
};

/**
 * Types a valid password pair, optionally ticks the Terms, and submits.
 *
 * @param wrapper - The mounted page.
 * @param tick - Whether to tick the Terms box first.
 */
const submit = (wrapper: ReturnType<typeof mountPage>['wrapper'], tick = false) => {
    const fields = wrapper.findAll('input[type=password]');
    return fields[0]
        .setValue(VALID_PASSWORD)
        .then(() => fields[1].setValue(VALID_PASSWORD))
        .then(() =>
            tick
                ? wrapper.get('[data-test=password-reset-terms-accepted] input').setValue(true)
                : undefined
        )
        .then(() => wrapper.get('form').trigger('submit'))
        .then(flushPromises);
};

/** The Terms box, when it is on screen. */
const termsBox = (wrapper: ReturnType<typeof mountPage>['wrapper']) =>
    wrapper.find('[data-test=password-reset-terms-accepted]');

beforeEach(() => {
    setActivePinia(createPinia());
    return loadLocale('en').then(() =>
        router.push('/en/account-setup#token=a-token').then(() => router.isReady())
    );
});

describe('PasswordResetConfirm, setup mode', () => {
    it('shows the Terms box unticked', () => {
        const { wrapper } = mountPage('setup');

        expect(termsBox(wrapper).exists()).toBe(true);
        expect(
            wrapper.get<HTMLInputElement>('[data-test=password-reset-terms-accepted] input').element
                .checked
        ).toBe(false);
    });

    it('opens the legal links of the box in a new tab, so the typed passwords are not lost', () => {
        const { wrapper } = mountPage('setup');
        const links = termsBox(wrapper).findAll('a');

        expect(links).toHaveLength(2);
        for (const link of links) {
            expect(link.attributes()).toMatchObject({ target: '_blank', rel: 'noopener' });
            expect(link.text()).toContain(' (opens in a new tab)');
        }
    });

    it('sends nothing until the box is ticked', () => {
        const { wrapper, confirm } = mountPage('setup');

        return submit(wrapper).then(() => {
            expect(confirm).not.toHaveBeenCalled();
        });
    });

    it('sends the tick with the new password once ticked', () => {
        const { wrapper, confirm } = mountPage('setup');
        confirm.mockResolvedValue(undefined);

        return submit(wrapper, true).then(() => {
            expect(confirm).toHaveBeenCalledExactlyOnceWith(
                'a-token',
                VALID_PASSWORD,
                VALID_PASSWORD,
                true
            );
        });
    });
});

describe('PasswordResetConfirm, reset mode', () => {
    it('hides the Terms box and sends no tick for an account that has accepted', () => {
        const { wrapper, confirm } = mountPage('reset');
        confirm.mockResolvedValue(undefined);

        return submit(wrapper).then(() => {
            expect(termsBox(wrapper).exists()).toBe(false);
            expect(confirm).toHaveBeenCalledExactlyOnceWith(
                'a-token',
                VALID_PASSWORD,
                VALID_PASSWORD,
                undefined
            );
        });
    });

    it('shows the box when the API names termsAccepted, then sends the tick', () => {
        const { wrapper, confirm } = mountPage('reset');
        confirm.mockRejectedValueOnce(
            aProblem(422, [
                {
                    code: 'VALIDATION_ERROR',
                    message: 'You must accept the Terms of Service',
                    details: { field: 'termsAccepted' },
                    field: 'termsAccepted'
                }
            ])
        );
        confirm.mockResolvedValue(undefined);

        return submit(wrapper)
            .then(() => {
                expect(termsBox(wrapper).exists()).toBe(true);
                return submit(wrapper, true);
            })
            .then(() => {
                expect(confirm).toHaveBeenLastCalledWith(
                    'a-token',
                    VALID_PASSWORD,
                    VALID_PASSWORD,
                    true
                );
            });
    });
});

/** The way on the page offers once the link itself is refused. */
const forgot = (wrapper: ReturnType<typeof mountPage>['wrapper']) =>
    wrapper.find('[data-test=password-reset-confirm-forgot]');

/** The refusal of a spent or unknown code: it names no field. */
const DEAD_LINK = aProblem(422, [
    { code: 'VALIDATION_ERROR', message: 'This link no longer works.' }
]);

/** Pastes a newer mailed link into the open page, and waits for the address to be clean again. */
const pasteNewerLink = () =>
    router
        .replace('/en/password-reset/confirm#token=new')
        .then(() => vi.waitFor(() => expect(router.currentRoute.value.hash).toBe('')))
        .then(flushPromises);

describe('PasswordResetConfirm, left while the answer travels', () => {
    it('moves nobody to sign-in', () => {
        const { wrapper, confirm } = mountPage('reset');
        const answer = Promise.withResolvers<undefined>();
        confirm.mockReturnValueOnce(answer.promise);
        const navigate = vi.spyOn(router, 'push');

        return submit(wrapper)
            .then(() => router.replace('/en/terms'))
            .then(() => {
                answer.resolve(undefined);
                return flushPromises();
            })
            .then(() => expect(navigate).not.toHaveBeenCalled());
    });
});

describe('PasswordResetConfirm, a dead link', () => {
    it('a newer link takes the dead one’s place, and the typed passwords stay', () =>
        router.push('/en/password-reset/confirm#token=old').then(() => {
            const { wrapper, confirm } = mountPage('reset');
            confirm.mockRejectedValueOnce(DEAD_LINK);
            confirm.mockResolvedValue(undefined);

            return submit(wrapper)
                .then(() => {
                    expect(forgot(wrapper).exists()).toBe(true);
                    return pasteNewerLink();
                })
                .then(() => {
                    expect(wrapper.find('[data-test=password-reset-confirm-error]').exists()).toBe(
                        false
                    );
                    expect(forgot(wrapper).exists()).toBe(false);
                    for (const field of wrapper.findAll<HTMLInputElement>('input[type=password]')) {
                        expect(field.element.value).toBe(VALID_PASSWORD);
                    }
                    return wrapper.get('form').trigger('submit').then(flushPromises);
                })
                .then(() =>
                    expect(confirm).toHaveBeenLastCalledWith(
                        'new',
                        VALID_PASSWORD,
                        VALID_PASSWORD,
                        undefined
                    )
                );
        }));

    it('drops the refusal of the older code when it comes after the paste', () =>
        router.push('/en/password-reset/confirm#token=old').then(() => {
            const { wrapper, confirm } = mountPage('reset');
            const answer = Promise.withResolvers<undefined>();
            confirm.mockReturnValueOnce(answer.promise);

            return submit(wrapper)
                .then(pasteNewerLink)
                .then(() => {
                    answer.reject(DEAD_LINK);
                    return flushPromises();
                })
                .then(() => {
                    expect(wrapper.find('[data-test=password-reset-confirm-error]').exists()).toBe(
                        false
                    );
                    expect(forgot(wrapper).exists()).toBe(false);
                });
        }));

    it('offers "Forgot password?" under a 422 that names no field', () => {
        const { wrapper, confirm } = mountPage('reset');
        confirm.mockRejectedValue(
            aProblem(422, [{ code: 'VALIDATION_ERROR', message: 'This link no longer works.' }])
        );

        expect(forgot(wrapper).exists()).toBe(false);
        return submit(wrapper).then(() => {
            expect(forgot(wrapper).text()).toBe('Forgot password?');
            expect(wrapper.find('[data-test=password-reset-confirm-error]').text()).toContain(
                'This link no longer works.'
            );
        });
    });

    it.each([
        ['a server fault', aProblem(500, [{ code: 'INTERNAL', message: 'Something went wrong' }])],
        [
            'a 422 that names a field',
            aProblem(422, [{ code: 'VALIDATION_ERROR', message: 'Too common', field: 'password' }])
        ]
    ])('offers no such link after %s', (_name, problem) => {
        const { wrapper, confirm } = mountPage('reset');
        confirm.mockRejectedValue(problem);

        return submit(wrapper).then(() => {
            expect(confirm).toHaveBeenCalledOnce();
            expect(forgot(wrapper).exists()).toBe(false);
        });
    });
});
