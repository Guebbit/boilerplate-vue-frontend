/**
 * @module
 * Mounts the real admin create-user page against a real, memory-history router: what the form
 * refuses before anything is sent, the exact payload it sends, where a success lands, and that an
 * API refusal blocks the form in place. `createUser` is spied at the store.
 */
import { afterEach, describe, expect, it, beforeEach, onTestFinished, vi } from 'vitest';
import { flushPromises, mount } from '@vue/test-utils';
import { createPinia, setActivePinia } from 'pinia';
import { createRouter, createMemoryHistory, RouterView } from 'vue-router';
import UserCreate from '../views/UserCreate.vue';
import { useUsersStore } from '../store';
import { useSessionStore } from '@/infrastructure/session.ts';
import { i18n, loadLocale, supportedLanguages } from '@/i18n';
import vuetify from '@/ui/vuetify';
import { collectModuleRoutes } from '@/kernel/registry';
import { enabledModules } from '@/modules';
import { wireModulesIntoCore } from '../../../../tests/support/unit/wire-modules.ts';
import { aProblem } from '../../../../tests/support/unit/fixtures.ts';
import { aUser } from '../../../../tests/support/unit/fixtures-users.ts';
import { useNotificationsStore } from '@guebbit/vue-toolkit';
import { signInForTest } from '../../../../tests/support/unit/fake-session.ts';

wireModulesIntoCore();

/**
 * The real app router, scoped to the modules this suite enables — success navigates for real.
 */
const router = createRouter({
    history: createMemoryHistory(),
    routes: [
        { path: '/:locale', component: RouterView, children: collectModuleRoutes(enabledModules) }
    ]
});

/**
 * Mounts the page with `createUser` spied BEFORE mount — the view destructures it at setup.
 *
 * @returns The wrapper and the spy each case configures.
 */
const mountPage = () => {
    const create = vi.spyOn(useUsersStore(), 'createUser');
    const wrapper = mount(UserCreate, {
        global: {
            plugins: [router, vuetify, i18n]
        }
    });
    return { wrapper, create };
};

/**
 * Types the two required fields and submits. `data-test` lands on Vuetify's wrapper, so the
 * value goes to the `input` inside it.
 *
 * @param wrapper - The mounted page.
 * @param fields - What to type.
 * @param fields.email - The address.
 * @param fields.username - The username.
 */
const fillAndSubmit = (
    wrapper: ReturnType<typeof mountPage>['wrapper'],
    fields: { email: string; username: string }
) =>
    wrapper
        .get('[data-test=user-email] input')
        .setValue(fields.email)
        .then(() => wrapper.get('[data-test=user-username] input').setValue(fields.username))
        .then(() => wrapper.get('form').trigger('submit'))
        .then(flushPromises);

beforeEach(() => {
    setActivePinia(createPinia());
    // An admin-like caller: the server answered with the roles they may assign.
    useSessionStore().grantableRoles = ['customer', 'manager', 'admin'];
    return loadLocale('en').then(() =>
        router.push('/en/users/create').then(() => router.isReady())
    );
});

/**
 * A create that succeeds navigates to the new user, and that navigation resolves a lazy route
 * component after the test body has returned. Left running it can land after the environment is
 * torn down (`history is not defined`), so each test ends by superseding it with a settled one.
 */
afterEach(() => router.push('/en/users/create').then(() => undefined));

describe('UserCreate', () => {
    it('starts with the "Active" switch on, as the server defaults it', () => {
        const { wrapper } = mountPage();

        expect(wrapper.get<HTMLInputElement>('[data-test=user-active] input').element.checked).toBe(
            true
        );
    });

    it('says the username is too short on an untouched form, and sends nothing', () => {
        const { wrapper, create } = mountPage();

        return wrapper
            .get('form')
            .trigger('submit')
            .then(flushPromises)
            .then(() => {
                expect(wrapper.get('[data-test=user-username] .v-messages').text()).toBe(
                    'Username must be at least 3 characters long'
                );
                expect(create).not.toHaveBeenCalled();
            });
    });

    it('sends active: false once the switch is turned off', () => {
        const { wrapper, create } = mountPage();
        create.mockResolvedValue(aUser({ id: 'u-new', email: 'ada@example.com' }));

        return wrapper
            .get('[data-test=user-active] input')
            .setValue(false)
            .then(() =>
                fillAndSubmit(wrapper, {
                    email: 'ada@example.com',
                    username: 'ada'
                })
            )
            .then(() => {
                expect(create).toHaveBeenCalledWith(
                    expect.objectContaining({ active: false }),
                    expect.anything()
                );
            });
    });

    it('refuses an address that is not one, and sends nothing', () => {
        const { wrapper, create } = mountPage();

        return fillAndSubmit(wrapper, {
            email: 'not-an-email',
            username: 'ada'
        }).then(() => {
            expect(create).not.toHaveBeenCalled();
            expect(wrapper.find('[data-test=user-email] .v-messages').text()).not.toBe('');
        });
    });

    it('sends exactly the typed fields, then opens the new user', () => {
        const { wrapper, create } = mountPage();
        create.mockResolvedValue(aUser({ id: 'u-new', email: 'ada@example.com' }));

        return fillAndSubmit(wrapper, {
            email: 'ada@example.com',
            username: 'ada'
        })
            .then(() => {
                expect(create).toHaveBeenCalledWith(
                    {
                        email: 'ada@example.com',
                        username: 'ada',
                        role: undefined,
                        active: true,
                        locale: undefined,
                        imageUpload: undefined
                    },
                    { requestOptions: undefined }
                );
                return vi.waitFor(() => {
                    if (!router.currentRoute.value.fullPath.endsWith('/u-new'))
                        throw new Error('still on the create page');
                });
            })
            .then(() => {
                expect(router.currentRoute.value.fullPath).toBe('/en/users/u-new');
            });
    });

    /**
     * A credential is its owner's alone: the form has no password and no setup switch, and says the
     * new owner is emailed a link to choose their own.
     */
    it('has no password field and no setup-email switch, and says the owner chooses their own', () => {
        const { wrapper } = mountPage();

        expect(wrapper.find('[data-test=user-password]').exists()).toBe(false);
        expect(wrapper.find('[data-test=user-send-setup-email]').exists()).toBe(false);
        expect(wrapper.get('[data-test=user-setup-email-note]').text()).toContain('emailed a link');
    });

    it('sends neither a password nor a setup flag', () => {
        const { wrapper, create } = mountPage();
        create.mockResolvedValue(aUser({ id: 'u-new', email: 'ada@example.com' }));

        return fillAndSubmit(wrapper, { email: 'ada@example.com', username: 'ada' }).then(() => {
            const sentKeys = Object.keys(create.mock.calls[0][0]);
            expect(sentKeys).not.toContain('password');
            expect(sentKeys).not.toContain('sendSetupEmail');
        });
    });

    it('blocks the form in place when the API refuses the create', () => {
        const { wrapper, create } = mountPage();
        create.mockRejectedValue(aProblem(500, [{ code: 'INTERNAL', message: 'Server error' }]));

        return fillAndSubmit(wrapper, {
            email: 'ada@example.com',
            username: 'ada'
        }).then(() => {
            expect(wrapper.find('[data-test=user-create-submit-error]').exists()).toBe(true);
            expect(router.currentRoute.value.fullPath).toBe('/en/users/create');
        });
    });

    /**
     * FormCard's submit button bound :loading only, and in Vuetify 4.1.5 loading does not
     * disable the button — a real second click (or Enter) while the first create was still in
     * flight fired a second request. FormCard now also binds :disabled="loading", which a
     * browser (and jsdom) refuses to dispatch a click's default action through.
     */
    it('disables the submit button while a create is in flight', () => {
        const { wrapper, create } = mountPage();
        create.mockReturnValue(new Promise(() => undefined));

        return wrapper
            .get('[data-test=user-email] input')
            .setValue('ada@example.com')
            .then(() => wrapper.get('[data-test=user-username] input').setValue('ada'))
            .then(() => wrapper.get('form').trigger('submit'))
            .then(flushPromises)
            .then(() => {
                expect(create).toHaveBeenCalledTimes(1);
                expect(
                    wrapper.get('form button[type=submit]').attributes('disabled')
                ).not.toBeUndefined();
            });
    });

    it('puts a field error the API names on that field, not in the banner', () => {
        const { wrapper, create } = mountPage();
        // As `onResponseReject` hands it on: the contract's `details.field`, lifted to `field`.
        create.mockRejectedValue(
            aProblem(422, [
                {
                    code: 'VALIDATION_ERROR',
                    message: 'Address already in use',
                    details: { field: 'email' },
                    field: 'email'
                }
            ])
        );

        return fillAndSubmit(wrapper, {
            email: 'ada@example.com',
            username: 'ada'
        }).then(() => {
            expect(wrapper.find('[data-test=user-email] .v-messages').text()).toContain(
                'Address already in use'
            );
            expect(wrapper.find('[data-test=user-create-submit-error]').exists()).toBe(false);
        });
    });

    /** What the API answers for a taken or reserved address. */
    it('shows the API’s own sentence for an address already used', () => {
        const { wrapper, create } = mountPage();
        const sentence = 'This email address is already used or reserved.';
        create.mockRejectedValue(aProblem(409, [{ code: 'CONFLICT', message: sentence }]));

        return fillAndSubmit(wrapper, {
            email: 'ada@example.com',
            username: 'ada'
        }).then(() => {
            expect(wrapper.get('[data-test=user-create-submit-error]').text()).toContain(sentence);
        });
    });

    /** A language the API added at runtime has no `generic.<code>` entry. */
    it('names a language that has no dictionary entry, never the raw key', () => {
        supportedLanguages.push('fr');
        onTestFinished(() => {
            supportedLanguages.splice(supportedLanguages.indexOf('fr'), 1);
        });
        const { wrapper } = mountPage();

        const select = wrapper
            .findAllComponents({ name: 'VSelect' })
            .find((candidate) => candidate.attributes('data-test') === 'user-locale');
        expect(select?.props('items')).toContainEqual({ value: 'fr', title: 'French' });
    });

    it('offers a moderator-like caller only the roles the server listed', () => {
        useSessionStore().grantableRoles = ['support'];
        const { wrapper } = mountPage();

        const select = wrapper
            .findAllComponents({ name: 'VSelect' })
            .find((candidate) => candidate.attributes('data-test') === 'user-role');
        expect(select?.props('items')).toEqual([
            { value: '', title: 'No staff role' },
            { value: 'support', title: 'support' }
        ]);
    });

    it('hides the role field for a caller who may assign no role, and still sends no role', () => {
        useSessionStore().grantableRoles = [];
        const { wrapper, create } = mountPage();
        create.mockResolvedValue(aUser({ id: 'u-new', email: 'ada@example.com' }));

        expect(wrapper.find('[data-test=user-role]').exists()).toBe(false);
        return fillAndSubmit(wrapper, { email: 'ada@example.com', username: 'ada' }).then(() => {
            expect(create).toHaveBeenCalledWith(
                expect.objectContaining({ role: undefined }),
                expect.anything()
            );
        });
    });
});

/** Presses Create and leaves the page before the answer. */
const createAndLeave = () => {
    const { wrapper, create } = mountPage();
    const answer = Promise.withResolvers<ReturnType<typeof aUser>>();
    create.mockReturnValue(answer.promise);
    return fillAndSubmit(wrapper, { email: 'ada@example.com', username: 'ada' }).then(() => {
        wrapper.unmount();
        return answer;
    });
};

describe('UserCreate — the answer lands after the page was left', () => {
    beforeEach(() => {
        signInForTest();
        useSessionStore().viewer = {
            id: 'operator1',
            email: 'operator@example.com',
            role: 'admin'
        };
    });

    it('does not move the person', () =>
        createAndLeave().then((answer) => {
            // Watched rather than read back: unmounting the only app resets this shared router.
            const push = vi.spyOn(router, 'push');
            answer.resolve(aUser({ id: 'u-new', email: 'ada@example.com' }));
            return flushPromises().then(() => {
                expect(push).not.toHaveBeenCalled();
            });
        }));

    it('toasts a refusal of a taken address, which has no field left to sit under', () =>
        createAndLeave()
            .then((answer) => {
                answer.reject(
                    aProblem(422, [{ code: 'VALIDATION_ERROR', message: 'Taken', field: 'email' }])
                );
                return flushPromises();
            })
            .then(() => {
                expect(useNotificationsStore().history.map(({ message }) => message)).toEqual([
                    'The user could not be created.'
                ]);
            }));

    it('locks the fields while the create travels', () => {
        const { wrapper, create } = mountPage();
        create.mockReturnValue(Promise.withResolvers<never>().promise);

        return fillAndSubmit(wrapper, { email: 'ada@example.com', username: 'ada' }).then(() => {
            expect(wrapper.find('fieldset').attributes('disabled')).toBeDefined();
        });
    });
});
