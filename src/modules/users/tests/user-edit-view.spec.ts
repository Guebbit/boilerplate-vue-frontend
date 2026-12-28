/**
 * @module
 * Mounts the real admin user-edit page against a real, memory-history router: the role is never a
 * field of the `PATCH` (it goes to its own door once confirmed, and an unchanged one goes nowhere),
 * and the confirm gate a role change or a deactivation goes through first. `UserAccessDialog`
 * itself is stubbed, its own picker/confirm behaviour being `user-access-dialog.spec.ts`'s job,
 * except where how the real one closes is the thing under test.
 */
import { describe, expect, it, beforeEach, onTestFinished, vi } from 'vitest';
import { flushPromises, mount } from '@vue/test-utils';
import { createPinia, setActivePinia } from 'pinia';
import { createRouter, createMemoryHistory, RouterView } from 'vue-router';
import { VDialog, VSelect } from 'vuetify/components';
import UserEdit from '../views/UserEdit.vue';
import UserAccessDialog from '../components/UserAccessDialog.vue';
import { i18n, loadLocale, supportedLanguages } from '@/i18n';
import vuetify from '@/ui/vuetify';
import { collectModuleRoutes } from '@/kernel/registry';
import { enabledModules } from '@/modules';
import { orvalMutator } from '@/infrastructure/http';
import { wireModulesIntoCore } from '../../../../tests/support/unit/wire-modules.ts';
import { emitOn, nextRenderTick } from '../../../../tests/support/unit/mounted-vm.ts';
import { useSessionStore } from '@/infrastructure/session.ts';
import { aProblem } from '../../../../tests/support/unit/fixtures.ts';
import {
    aUser,
    ALL_USER_ACTIONS,
    NO_USER_ACTIONS,
    userActionsOf
} from '../../../../tests/support/unit/fixtures-users.ts';
import {
    contractRequest,
    parseOrvalFixture
} from '../../../../tests/support/unit/orval-fixture-schema.ts';
import * as schemas from '@api/schemas';
import { useDialogStore } from '@/ui/dialog.ts';
import { queryClient } from '@/infrastructure/query-client.ts';
import { useNotificationsStore } from '@guebbit/vue-toolkit';
import { signInForTest } from '../../../../tests/support/unit/fake-session.ts';
import FormImageUpload from '@/ui/molecules/FormImageUpload.vue';
import CardMaterialStat from '@/ui/organisms/CardMaterialStat.vue';

wireModulesIntoCore();

vi.mock('@/infrastructure/http', () => ({
    orvalMutator: vi.fn()
}));

/**
 * The real app router, scoped to the modules this suite enables.
 */
const router = createRouter({
    history: createMemoryHistory(),
    routes: [
        { path: '/:locale', component: RouterView, children: collectModuleRoutes(enabledModules) }
    ]
});

/** The record every test loads and edits. */
const LOADED_USER = aUser({
    id: 'u1',
    username: 'ada',
    email: 'ada@example.com',
    role: 'customer',
    active: true,
    // The server's answer for the signed-in admin on this account.
    actions: ALL_USER_ACTIONS
});

/** The record the clearing cases load: all three optional fields set. */
const USER_WITH_CONTACT = aUser({
    ...LOADED_USER,
    phone: '+15550100',
    website: 'https://ada.example.com',
    locale: 'en'
});

/** Which record `GET` answers with; reset per test. */
let loadedUser = LOADED_USER;

/**
 * Answers every call with {@link loadedUser}, as the contract says every user door does, except a
 * DELETE, which has no body.
 */
const mockTransport = () => {
    vi.mocked(orvalMutator).mockImplementation((config: { url?: string; method?: string }) =>
        Promise.resolve(
            parseOrvalFixture(
                config.method,
                config.url,
                config.method === 'DELETE' ? undefined : loadedUser
            )
        )
    );
};

/**
 * The last PATCH request's body, or `undefined` when none was sent.
 */
const lastPatchBody = () =>
    vi.mocked(orvalMutator).mock.calls.find(([config]) => config.method === 'PATCH')?.[0].data as
        Record<string, unknown> | undefined;

/**
 * Mounts the page for user `u1`, as the router would with `props: true` on `users/:id/edit`.
 *
 * @param realDialog - Mount the real access dialog, which is stubbed otherwise.
 * @returns The mounted wrapper.
 */
const mountPage = ({ realDialog = false } = {}) =>
    mount(UserEdit, {
        props: { id: 'u1' },
        global: {
            plugins: [router, vuetify, i18n],
            stubs: { UserAccessDialog: !realDialog }
        }
    });

/** Picks `manager` in the role select, as `update:modelValue` is what `VSelect` drives. */
const chooseManager = (wrapper: ReturnType<typeof mountPage>) => {
    const roleSelect = wrapper
        .findAllComponents(VSelect)
        .find((select) => select.attributes('data-test') === 'user-edit-role');
    if (roleSelect) emitOn(roleSelect, 'update:modelValue', 'manager');
    return nextRenderTick(wrapper);
};

beforeEach(() => {
    setActivePinia(createPinia());
    vi.clearAllMocks();
    loadedUser = LOADED_USER;
    // An admin-like caller: the server answered with the roles they may assign.
    useSessionStore().grantableRoles = ['customer', 'manager', 'admin'];
    mockTransport();
    return loadLocale('en').then(() =>
        router.push('/en/users/u1/edit').then(() => router.isReady())
    );
});

describe('UserEdit', () => {
    it('saves an unrelated field change with no role in the body, and no dialog', () => {
        const wrapper = mountPage();

        return flushPromises()
            .then(() => wrapper.get('[data-test=user-edit-username] input').setValue('ada2'))
            .then(() => wrapper.get('form').trigger('submit'))
            .then(flushPromises)
            .then(() => {
                expect(wrapper.findComponent(UserAccessDialog).props('target')).toBeUndefined();
                const body = lastPatchBody();
                /**
                 * Proves the PATCH is a shape the real endpoint accepts, not just the
                 * shape this test expected — `UpdateUserByIdBody` is a `strictObject`, so a stray
                 * key this assertion never thought to name would fail it too.
                 */
                const sent = contractRequest(schemas.UpdateUserByIdBody, body);
                // Only what changed is sent: the loaded record is the baseline.
                expect(sent).toEqual({ username: 'ada2' });
            });
    });

    /**
     * The bug e2e's users.cy.ts caught: a record loaded with no phone/website/locale
     * defaults those fields to `''` (see the form's own initial-value note), and sending `''`
     * back trips the contract's own `minLength`/pattern with a live 422 — every edit of a user
     * who has never set any of the three failed, unrelated to what was actually being changed.
     * `contractRequest` is what actually caught it: the old `toMatchObject` here
     * only checked the fields it named, and `locale: ''` slipped past that unnoticed.
     */
    it('omits phone, website and locale from the PATCH when the record has none set', () => {
        const wrapper = mountPage();

        return flushPromises()
            .then(() => wrapper.get('[data-test=user-edit-username] input').setValue('ada2'))
            .then(() => wrapper.get('form').trigger('submit'))
            .then(flushPromises)
            .then(() => {
                const body = lastPatchBody();
                /**
                 * Proves the PATCH is a shape the real endpoint accepts — a `strictObject` schema
                 * that also enforces `minLength`/pattern per field, not just the shape this test
                 * expected.
                 */
                expect(contractRequest(schemas.UpdateUserByIdBody, body)).toMatchObject({
                    username: 'ada2'
                });
                expect(body?.locale).toBeUndefined();
                expect(body?.phone).toBeUndefined();
                expect(body?.website).toBeUndefined();
            });
    });

    it('sends null for a phone and website the admin cleared, so the value really goes', () => {
        loadedUser = USER_WITH_CONTACT;
        const wrapper = mountPage();

        return flushPromises()
            .then(() => wrapper.get('[data-test=user-edit-phone] input').setValue(''))
            .then(() => wrapper.get('[data-test=user-edit-website] input').setValue(''))
            .then(() => wrapper.get('form').trigger('submit'))
            .then(flushPromises)
            .then(() => {
                const body = lastPatchBody();
                expect(contractRequest(schemas.UpdateUserByIdBody, body)).toMatchObject({
                    phone: null,
                    website: null
                });
            });
    });

    it('tells a website that is not an http(s) address under the field, and sends nothing', () => {
        const wrapper = mountPage();

        return flushPromises()
            .then(() => wrapper.get('[data-test=user-edit-website] input').setValue('pia.com'))
            .then(() => wrapper.get('form').trigger('submit'))
            .then(flushPromises)
            .then(() => {
                expect(wrapper.get('[data-test=user-edit-website]').text()).toContain(
                    'Enter a valid URL'
                );
                expect(lastPatchBody()).toBeUndefined();
            });
    });

    it('sends null for a locale the admin cleared', () => {
        loadedUser = USER_WITH_CONTACT;
        const wrapper = mountPage();

        return flushPromises()
            .then(() => {
                const localeSelect = wrapper
                    .findAllComponents(VSelect)
                    .find((select) => select.attributes('data-test') === 'user-edit-locale');
                if (localeSelect) emitOn(localeSelect, 'update:modelValue', '');
                return nextRenderTick(wrapper);
            })
            .then(() => wrapper.get('form').trigger('submit'))
            .then(flushPromises)
            .then(() => {
                expect(contractRequest(schemas.UpdateUserByIdBody, lastPatchBody())).toMatchObject({
                    locale: null
                });
            });
    });

    it('opens the confirm dialog on a role change, and sends nothing until confirmed', () => {
        const wrapper = mountPage();

        return flushPromises()
            .then(() => {
                /**
                 * Vuetify's `VSelect` drives its value through `update:modelValue`, not the
                 * hidden native `<select>` it renders for autofill — emitting the update directly
                 * is what `setValue()` would otherwise need a real menu click to reach.
                 */
                const roleSelect = wrapper
                    .findAllComponents(VSelect)
                    .find((select) => select.attributes('data-test') === 'user-edit-role');
                if (roleSelect) emitOn(roleSelect, 'update:modelValue', 'manager');
                return nextRenderTick(wrapper);
            })
            .then(() => wrapper.get('form').trigger('submit'))
            .then(flushPromises)
            .then(() => {
                // Nothing sent yet — the dialog is open, waiting on the admin.
                expect(lastPatchBody()).toBeUndefined();
                const dialog = wrapper.findComponent(UserAccessDialog);
                expect(dialog.props('target')).toMatchObject({ id: 'u1', role: 'customer' });
                expect(dialog.props('options')).toMatchObject({
                    skipPicker: true,
                    chosenRole: 'manager'
                });
                emitOn(dialog, 'confirm', { role: 'manager' });
            })
            .then(flushPromises)
            .then(() => {
                // A role-only save has no profile change: no PATCH at all, just the door.
                expect(lastPatchBody()).toBeUndefined();
                const doors = postsTo('/users/u1/assign-role');
                expect(doors).toHaveLength(1);
                expect(contractRequest(schemas.AssignUserRoleBody, doors[0]?.[0].data)).toEqual({
                    role: 'manager'
                });
            });
    });

    it('saves the profile first, without the role, and then calls the role door', () => {
        const wrapper = mountPage();

        return flushPromises()
            .then(() => wrapper.get('[data-test=user-edit-username] input').setValue('ada2'))
            .then(() => {
                const roleSelect = wrapper
                    .findAllComponents(VSelect)
                    .find((select) => select.attributes('data-test') === 'user-edit-role');
                if (roleSelect) emitOn(roleSelect, 'update:modelValue', '');
                return nextRenderTick(wrapper);
            })
            .then(() => wrapper.get('form').trigger('submit'))
            .then(flushPromises)
            .then(() => emitOn(wrapper.findComponent(UserAccessDialog), 'confirm', { role: null }))
            .then(flushPromises)
            .then(() => {
                const sent = vi
                    .mocked(orvalMutator)
                    .mock.calls.map(([config]) => `${config.method} ${config.url}`)
                    .filter((call) => call !== 'GET /users/u1');
                expect(sent).toEqual(['PATCH /users/u1', 'POST /users/u1/revoke-role']);
                expect(contractRequest(schemas.UpdateUserByIdBody, lastPatchBody())).toEqual({
                    username: 'ada2'
                });
            });
    });

    it('sends nothing when the confirm dialog is canceled', () => {
        const wrapper = mountPage();

        return flushPromises()
            .then(() => {
                const roleSelect = wrapper
                    .findAllComponents(VSelect)
                    .find((select) => select.attributes('data-test') === 'user-edit-role');
                if (roleSelect) emitOn(roleSelect, 'update:modelValue', 'manager');
                return nextRenderTick(wrapper);
            })
            .then(() => wrapper.get('form').trigger('submit'))
            .then(flushPromises)
            .then(() => emitOn(wrapper.findComponent(UserAccessDialog), 'cancel'))
            .then(flushPromises)
            .then(() => {
                expect(lastPatchBody()).toBeUndefined();
            });
    });
});

/** How many times the record was read. */
const userReads = () =>
    vi
        .mocked(orvalMutator)
        .mock.calls.filter(([config]) => config.method === 'GET' && config.url === '/users/u1')
        .length;

describe('UserEdit — a save answered 412', () => {
    /** The reject envelope `onResponseReject` builds for the API's 412. */
    const PRECONDITION_FAILED = aProblem(412, [
        { code: 'PRECONDITION_FAILED', message: 'Precondition failed' }
    ]);

    /** Answers every GET as usual and every PATCH with the 412. */
    const mockRefusedPatch = () => {
        vi.mocked(orvalMutator).mockImplementation((config: { url?: string; method?: string }) =>
            config.method === 'PATCH'
                ? // eslint-disable-next-line @typescript-eslint/prefer-promise-reject-errors -- the API's error ENVELOPE is this client's rejection contract
                  Promise.reject(PRECONDITION_FAILED)
                : Promise.resolve(parseOrvalFixture(config.method, config.url, loadedUser))
        );
    };

    /** Mounts, edits the username, submits, and settles. */
    const submitRefused = () => {
        mockRefusedPatch();
        const wrapper = mountPage();
        return flushPromises()
            .then(() => wrapper.get('[data-test=user-edit-username] input').setValue('ada2'))
            .then(() => wrapper.get('form').trigger('submit'))
            .then(flushPromises)
            .then(() => wrapper);
    };

    it('warns that the user changed, and offers to reload', () =>
        submitRefused().then((wrapper) => {
            const alert = wrapper.get('[data-test=user-edit-submit-error]');
            expect(alert.text()).toContain(i18n.global.t('generic.error-save-again'));
            expect(alert.classes().join(' ')).toContain('warning');
            expect(wrapper.find('[data-test=user-edit-reload-latest]').exists()).toBe(true);
        }));

    it('does the same when the 412 follows an action on the user', () => {
        mockRefusedPatch();
        const wrapper = mountPage();
        return flushPromises()
            .then(() => wrapper.get('[data-test=user-edit-activate]').trigger('click'))
            .then(flushPromises)
            .then(() => wrapper.get('[data-test=user-edit-username] input').setValue('ada2'))
            .then(() => wrapper.get('form').trigger('submit'))
            .then(flushPromises)
            .then(() => {
                expect(postsTo('/users/u1/activate')).toHaveLength(1);
                expect(wrapper.find('[data-test=user-edit-reload-latest]').exists()).toBe(true);
            });
    });

    it('re-reads the user past the store cache on "reload latest", and clears the warning', () =>
        submitRefused().then((wrapper) => {
            const readsBefore = userReads();
            return wrapper
                .get('[data-test=user-edit-reload-latest]')
                .trigger('click')
                .then(flushPromises)
                .then(() => {
                    expect(userReads()).toBe(readsBefore + 1);
                    expect(wrapper.find('[data-test=user-edit-reload-latest]').exists()).toBe(
                        false
                    );
                });
        }));
});

/** What the username field holds. */
const name = (wrapper: ReturnType<typeof mountPage>) =>
    wrapper.get<HTMLInputElement>('[data-test=user-edit-username] input').element.value;

/** Whether Save is disabled. */
const saveLocked = (wrapper: ReturnType<typeof mountPage>) =>
    wrapper.get('[data-test=user-edit-submit]').attributes('disabled') !== undefined;

/** The record with a picture, and what the signed-in admin may do to it. */
const withPicture = (actions = ALL_USER_ACTIONS) =>
    aUser({ ...LOADED_USER, imageUrl: 'https://cdn.example.com/ada.webp', actions });

/** Every call that writes, as `METHOD url`. */
const writes = () =>
    vi
        .mocked(orvalMutator)
        .mock.calls.filter(([config]) => config.method !== 'GET')
        .map(([config]) => `${config.method} ${config.url}`);

/** An answer as late as a server's. */
const late = (body: unknown) => new Promise((resolve) => setTimeout(() => resolve(body), 5));

/**
 * The server takes each write. A `PATCH`, or the role door when `failing` says so, is then
 * answered with `status` (`0`: no answer at all), and the record is read again, as the http
 * layer does after a write nobody answered for.
 */
const storesThenFails = (status: number, failing: 'patch' | 'role') =>
    vi
        .mocked(orvalMutator)
        .mockImplementation((config: { url?: string; method?: string; data?: unknown }) => {
            if (config.method === 'GET')
                return late(parseOrvalFixture(config.method, config.url, loadedUser));
            const role = config.url?.endsWith('/assign-role') === true;
            loadedUser = { ...loadedUser, ...(config.data as Partial<typeof LOADED_USER>) };
            if (role === (failing === 'role')) {
                // eslint-disable-next-line @typescript-eslint/no-floating-promises -- resolves even when a refetch fails
                void queryClient.invalidateQueries();
                // eslint-disable-next-line @typescript-eslint/prefer-promise-reject-errors -- the API's error ENVELOPE is this client's rejection contract
                return Promise.reject(aProblem(status, []));
            }
            return late(parseOrvalFixture(config.method, config.url, loadedUser));
        });

/**
 * Words typed and not saved, against a colleague who saved first. The page takes its record from its
 * own watcher, so a read the store makes for someone else never refills the form.
 */
describe('UserEdit — words not saved yet', () => {
    /** Set to make the next read of the record fail. */
    let readFails = false;
    let patchLands = false;

    /**
     * Answers reads with {@link loadedUser}, a few milliseconds late as a server would (answered at
     * once, the toolkit drops the re-read and the loss goes unseen), and refuses every `PATCH` as
     * stale unless a test says it lands.
     */
    beforeEach(() => {
        readFails = false;
        patchLands = false;
        queryClient.clear();
        vi.mocked(orvalMutator).mockImplementation((config: { url?: string; method?: string }) => {
            const stale = config.method === 'PATCH' && !patchLands;
            if (stale || (config.url === '/users/u1' && readFails))
                // eslint-disable-next-line @typescript-eslint/prefer-promise-reject-errors -- the API's error ENVELOPE is this client's rejection contract
                return Promise.reject(
                    stale
                        ? aProblem(412, [{ code: 'PRECONDITION_FAILED', message: 'Stale' }])
                        : aProblem(500, [{ code: 'INTERNAL', message: 'Server error' }])
                );
            return new Promise<void>((resolve) => setTimeout(resolve, 5)).then(() =>
                parseOrvalFixture(config.method, config.url, loadedUser)
            );
        });
    });

    /** The page, loaded, with a new name typed and not saved. */
    const typed = () => {
        const wrapper = mountPage();
        return settle()
            .then(() => wrapper.get('[data-test=user-edit-username] input').setValue('ada2'))
            .then(() => wrapper);
    };

    /** Waits until nothing is in flight and the page has drawn what came back. */
    const settle = (): Promise<void> =>
        new Promise((resolve) => setTimeout(resolve, 20))
            .then(flushPromises)
            .then(() =>
                queryClient.isFetching() + queryClient.isMutating() > 0 ? settle() : undefined
            );

    /** A colleague saves, and the page reads again, as a window focus does. */
    const colleagueSaves = (changes: Partial<typeof LOADED_USER>) => {
        loadedUser = { ...loadedUser, ...changes };
        return queryClient.invalidateQueries().then(settle);
    };

    it('keeps them, with Save locked, when the save is refused as stale', () =>
        typed().then((wrapper) => {
            loadedUser = { ...loadedUser, username: 'grace' };
            // The store reads the record again after a failed write, a moment later.
            return wrapper
                .get('form')
                .trigger('submit')
                .then(settle)
                .then(() => {
                    expect(name(wrapper)).toBe('ada2');
                    expect(saveLocked(wrapper)).toBe(true);
                    expect(wrapper.find('[data-test=user-edit-reload-latest]').exists()).toBe(true);
                });
        }));

    it('keeps them, still locked, when "Reload latest" fails', () =>
        typed().then((wrapper) =>
            colleagueSaves({ username: 'grace' })
                .then(() => {
                    readFails = true;
                    return wrapper.get('[data-test=user-edit-reload-latest]').trigger('click');
                })
                .then(settle)
                .then(() => {
                    expect(name(wrapper)).toBe('ada2');
                    expect(saveLocked(wrapper)).toBe(true);
                    expect(wrapper.find('[data-test=user-edit-reload-latest]').exists()).toBe(true);
                })
        ));

    it('shows the colleague’s words on "Reload latest", and unlocks Save', () =>
        typed().then((wrapper) =>
            colleagueSaves({ username: 'grace' })
                .then(() => wrapper.get('[data-test=user-edit-reload-latest]').trigger('click'))
                .then(settle)
                .then(() => {
                    expect(name(wrapper)).toBe('grace');
                    expect(saveLocked(wrapper)).toBe(false);
                })
        ));

    it('locks Save on a colleague’s change to a field nobody here touched', () =>
        typed().then((wrapper) =>
            colleagueSaves({ website: 'https://grace.example.com' }).then(() => {
                expect(name(wrapper)).toBe('ada2');
                expect(saveLocked(wrapper)).toBe(true);
            })
        ));

    it.each<[string, string, (wrapper: ReturnType<typeof mountPage>) => void]>([
        ['removing the picture', 'user-edit-avatar-remove', () => undefined],
        ['activating', 'user-edit-activate', () => undefined],
        [
            'deactivating',
            'user-edit-deactivate',
            (wrapper) =>
                emitOn(wrapper.findComponent(UserAccessDialog), 'confirm', { active: false })
        ]
    ])('keeps the warning and "Reload latest" through %s', (_, button, answer) => {
        loadedUser = withPicture();
        patchLands = true;
        vi.spyOn(useDialogStore(), 'confirm').mockResolvedValue(true);
        return typed().then((wrapper) =>
            colleagueSaves({ username: 'grace' })
                .then(() => wrapper.get(`[data-test=${button}]`).trigger('click'))
                .then(flushPromises)
                .then(() => answer(wrapper))
                .then(settle)
                .then(() => {
                    expect(writes()).toHaveLength(1);
                    expect(wrapper.get('[data-test=user-edit-submit-error]').text()).toContain(
                        'Someone else changed this'
                    );
                    expect(wrapper.find('[data-test=user-edit-reload-latest]').exists()).toBe(true);
                    expect(saveLocked(wrapper)).toBe(true);
                })
        );
    });

    /** Presses Save and waits for all of it. */
    const press = (wrapper: ReturnType<typeof mountPage>) =>
        wrapper.get('form').trigger('submit').then(settle);

    it.each([0, 412, 502, 504])(
        'tells a save as saved when it was stored and answered %i',
        (status) =>
            typed().then((wrapper) => {
                storesThenFails(status, 'patch');
                return press(wrapper).then(() => {
                    expect(useNotificationsStore().history.map(({ message }) => message)).toContain(
                        i18n.global.t('user-edit-page.success-update')
                    );
                    expect(wrapper.find('[data-test=user-edit-submit-error]').exists()).toBe(false);
                    expect(wrapper.find('[data-test=user-edit-reload-latest]').exists()).toBe(
                        false
                    );
                });
            })
    );

    it('tells it saved when only the answer of the role door was lost', () =>
        typed().then((wrapper) => {
            storesThenFails(0, 'role');
            return chooseManager(wrapper)
                .then(() => wrapper.get('form').trigger('submit'))
                .then(flushPromises)
                .then(() =>
                    emitOn(wrapper.findComponent(UserAccessDialog), 'confirm', { role: 'manager' })
                )
                .then(settle)
                .then(() => {
                    expect(useNotificationsStore().history.map(({ message }) => message)).toContain(
                        i18n.global.t('user-edit-page.success-update')
                    );
                    expect(wrapper.find('[data-test=user-edit-submit-error]').exists()).toBe(false);
                    expect(wrapper.find('[data-test=user-edit-reload-latest]').exists()).toBe(
                        false
                    );
                });
        }));

    it('locks Save when a colleague saves the value the server refused from here', () =>
        typed().then((wrapper) => {
            // The server answered, and stored nothing.
            vi.mocked(orvalMutator).mockImplementation(
                (config: { url?: string; method?: string }) =>
                    config.method === 'GET'
                        ? late(parseOrvalFixture(config.method, config.url, loadedUser))
                        : // eslint-disable-next-line @typescript-eslint/prefer-promise-reject-errors -- the API's error ENVELOPE is this client's rejection contract
                          Promise.reject(aProblem(500, []))
            );
            return press(wrapper)
                .then(() => wrapper.get('[data-test=user-edit-username] input').setValue('ada3'))
                .then(() => colleagueSaves({ username: 'ada2' }))
                .then(() => {
                    expect(name(wrapper)).toBe('ada3');
                    expect(saveLocked(wrapper)).toBe(true);
                });
        }));

    it('locks Save when a colleague saves what was typed before a cancelled role question', () =>
        typed().then((wrapper) =>
            chooseManager(wrapper)
                .then(() => wrapper.get('form').trigger('submit'))
                .then(flushPromises)
                .then(() => emitOn(wrapper.findComponent(UserAccessDialog), 'cancel'))
                .then(settle)
                .then(() => wrapper.get('[data-test=user-edit-username] input').setValue('ada3'))
                .then(() => colleagueSaves({ username: 'ada2' }))
                .then(() => {
                    expect(writes()).toHaveLength(0);
                    expect(name(wrapper)).toBe('ada3');
                    expect(saveLocked(wrapper)).toBe(true);
                })
        ));

    it('leaves Save open on a change outside the form', () =>
        typed().then((wrapper) =>
            colleagueSaves({ active: false }).then(() => {
                expect(name(wrapper)).toBe('ada2');
                expect(saveLocked(wrapper)).toBe(false);
            })
        ));
});

/** Whether the Vuetify field behind a `data-test` id is disabled. */
const isDisabled = (wrapper: ReturnType<typeof mountPage>, test: string) =>
    wrapper.get(`[data-test=${test}]`).classes().includes('v-input--disabled');

/**
 * Every control follows the row's `actions`: with no `update` the profile fields are disabled, with
 * no `assignRole` the role is, and the status buttons show only when the move is allowed. A
 * credential is the owner's alone, so there is no email field and no password field at all.
 */
describe('UserEdit — what each row allows', () => {
    it('has no email field and no password field', () => {
        const wrapper = mountPage();

        return flushPromises().then(() => {
            expect(wrapper.find('[data-test=user-edit-email]').exists()).toBe(false);
            expect(wrapper.find('[data-test=user-edit-password]').exists()).toBe(false);
        });
    });

    it('enables every control, the role included, when the row allows them', () => {
        const wrapper = mountPage();

        return flushPromises().then(() => {
            for (const test of ['user-edit-username', 'user-edit-phone', 'user-edit-role'])
                expect(isDisabled(wrapper, test)).toBe(false);
        });
    });

    it('disables the profile fields and the role when the row allows no update', () => {
        loadedUser = aUser({
            ...LOADED_USER,
            actions: userActionsOf({
                activate: true,
                deactivate: true
            })
        });
        const wrapper = mountPage();

        return flushPromises().then(() => {
            expect(isDisabled(wrapper, 'user-edit-username')).toBe(true);
            expect(isDisabled(wrapper, 'user-edit-role')).toBe(true);
            expect(wrapper.find('[data-test=user-edit-deactivate]').exists()).toBe(true);
        });
    });

    // Support: may correct a profile and may not lock someone out.
    it('shows no status button when the row allows no status move', () => {
        loadedUser = aUser({
            ...LOADED_USER,
            actions: userActionsOf({ update: true, assignRole: true })
        });
        const wrapper = mountPage();

        return flushPromises().then(() => {
            expect(wrapper.find('[data-test=user-edit-deactivate]').exists()).toBe(false);
            expect(wrapper.find('[data-test=user-edit-activate]').exists()).toBe(false);
            expect(isDisabled(wrapper, 'user-edit-username')).toBe(false);
        });
    });

    it('disables the whole form on an account that allows nothing', () => {
        loadedUser = aUser({
            ...LOADED_USER,
            actions: NO_USER_ACTIONS
        });
        const wrapper = mountPage();

        return flushPromises().then(() => {
            expect(isDisabled(wrapper, 'user-edit-username')).toBe(true);
            expect(
                wrapper.get('[data-test=user-edit-submit]').attributes('disabled')
            ).toBeDefined();
        });
    });

    it('offers the signed-in admin their own role when the server allows it', () => {
        const session = useSessionStore();
        session.viewer = { id: 'u1', email: 'ada@example.com', role: 'admin' };
        const wrapper = mountPage();

        return flushPromises().then(() => {
            expect(isDisabled(wrapper, 'user-edit-role')).toBe(false);
            expect(isDisabled(wrapper, 'user-edit-username')).toBe(false);
        });
    });

    it('disables the role select for a caller who may assign no role', () => {
        useSessionStore().grantableRoles = [];
        const wrapper = mountPage();

        return flushPromises().then(() => {
            expect(isDisabled(wrapper, 'user-edit-role')).toBe(true);
            expect(isDisabled(wrapper, 'user-edit-username')).toBe(false);
        });
    });

    it('offers a moderator-like caller only support, plus the account’s current role', () => {
        useSessionStore().grantableRoles = ['support'];
        loadedUser = aUser({ ...LOADED_USER, role: 'manager' });
        const wrapper = mountPage();

        return flushPromises().then(() => {
            const select = wrapper
                .findAllComponents({ name: 'VSelect' })
                .find((candidate) => candidate.attributes('data-test') === 'user-edit-role');
            expect(select?.props('items')).toEqual([
                { value: '', title: 'No staff role' },
                { value: 'support', title: 'support' },
                { value: 'manager', title: 'manager' }
            ]);
        });
    });
});

/** The `POST` requests to one url, in call order. */
const postsTo = (url: string) =>
    vi
        .mocked(orvalMutator)
        .mock.calls.filter(([config]) => config.method === 'POST' && config.url === url);

/**
 * Status is an action, not a field of the `PATCH`: Deactivate asks the access dialog first (it
 * ends every session), Activate calls straight away, and neither sends a `PATCH`.
 */
describe('UserEdit — activating and deactivating', () => {
    it('asks the access dialog to confirm a deactivation, and calls the endpoint once confirmed', () => {
        const wrapper = mountPage();

        return flushPromises()
            .then(() => wrapper.get('[data-test=user-edit-deactivate]').trigger('click'))
            .then(flushPromises)
            .then(() => {
                const dialog = wrapper.findComponent(UserAccessDialog);
                expect(dialog.props('options')).toMatchObject({
                    skipPicker: true,
                    chosenActive: false
                });
                expect(postsTo('/users/u1/deactivate')).toHaveLength(0);
                emitOn(dialog, 'confirm', { active: false });
            })
            .then(flushPromises)
            .then(() => {
                expect(postsTo('/users/u1/deactivate')).toHaveLength(1);
                expect(lastPatchBody()).toBeUndefined();
            });
    });

    it('sends nothing when the deactivation is canceled', () => {
        const wrapper = mountPage();

        return flushPromises()
            .then(() => wrapper.get('[data-test=user-edit-deactivate]').trigger('click'))
            .then(flushPromises)
            .then(() => emitOn(wrapper.findComponent(UserAccessDialog), 'cancel'))
            .then(flushPromises)
            .then(() => {
                expect(postsTo('/users/u1/deactivate')).toHaveLength(0);
            });
    });

    it('says a deleted account is deleted, and then disabled too once deactivated', () => {
        const deleted = aUser({ ...LOADED_USER, deletedAt: '2026-10-01T00:00:00.000Z' });
        loadedUser = deleted;
        const wrapper = mountPage();
        const status = (): unknown =>
            wrapper
                .findAllComponents(CardMaterialStat)
                .find(
                    (tile) => tile.props('title') === i18n.global.t('user-target-page.label-active')
                )
                ?.props('value');

        return flushPromises()
            .then(() => {
                expect(status()).toBe('Deleted');
                return wrapper.get('[data-test=user-edit-deactivate]').trigger('click');
            })
            .then(flushPromises)
            .then(() => {
                loadedUser = aUser({ ...deleted, active: false });
                emitOn(wrapper.findComponent(UserAccessDialog), 'confirm', { active: false });
            })
            .then(flushPromises)
            .then(() => {
                expect(status()).toBe('Deleted · Disabled');
            });
    });

    it('activates straight away, with no dialog', () => {
        const wrapper = mountPage();

        return flushPromises()
            .then(() => wrapper.get('[data-test=user-edit-activate]').trigger('click'))
            .then(flushPromises)
            .then(() => {
                expect(postsTo('/users/u1/activate')).toHaveLength(1);
                expect(wrapper.findComponent(UserAccessDialog).props('target')).toBeUndefined();
            });
    });
});

/**
 * Escape and a click beside the dialog close it through its `v-model`, never through its Cancel
 * button. Only the real dialog does that: a stub has no way to be closed.
 */
describe('UserEdit — the role question closed without an answer', () => {
    it('counts Escape as Cancel: nothing is sent and Save works again', () => {
        const wrapper = mountPage({ realDialog: true });
        const saveButton = () => wrapper.get('[data-test=user-edit-submit]');

        return flushPromises()
            .then(() => chooseManager(wrapper))
            .then(() => wrapper.get('form').trigger('submit'))
            .then(flushPromises)
            .then(() => {
                expect(saveButton().attributes('disabled')).toBeDefined();
                wrapper.findComponent(VDialog).vm.$emit('update:modelValue', false);
            })
            .then(flushPromises)
            .then(() => {
                expect(saveButton().attributes('disabled')).toBeUndefined();
                expect(lastPatchBody()).toBeUndefined();
                expect(postsTo('/users/u1/assign-role')).toHaveLength(0);
            });
    });
});

/** Every PATCH the page sent. */
const patches = () =>
    vi
        .mocked(orvalMutator)
        .mock.calls.map(([config]) => config)
        .filter((config) => config.method === 'PATCH');

describe('UserEdit — removing the picture', () => {
    it('offers no button on an account with no picture', () => {
        const wrapper = mountPage();

        return flushPromises().then(() => {
            expect(wrapper.find('[data-test=user-edit-avatar-remove]').exists()).toBe(false);
        });
    });

    it('offers no button when the row does not allow the update', () => {
        loadedUser = withPicture(NO_USER_ACTIONS);
        const wrapper = mountPage();

        return flushPromises().then(() => {
            expect(wrapper.find('[data-test=user-edit-avatar-remove]').exists()).toBe(false);
        });
    });

    it('sends nothing when the admin declines', () => {
        loadedUser = withPicture();
        const confirm = vi.spyOn(useDialogStore(), 'confirm').mockResolvedValue(false);
        const wrapper = mountPage();

        return flushPromises()
            .then(() => wrapper.get('[data-test=user-edit-avatar-remove]').trigger('click'))
            .then(flushPromises)
            .then(() => {
                expect(confirm).toHaveBeenCalledOnce();
                expect(patches()).toHaveLength(0);
            });
    });

    it('sends `imageUrl: null` once, even on a double press', () => {
        loadedUser = withPicture();
        vi.spyOn(useDialogStore(), 'confirm').mockResolvedValue(true);
        const wrapper = mountPage();

        return flushPromises()
            .then(() => {
                const button = wrapper.get('[data-test=user-edit-avatar-remove]');
                return Promise.all([button.trigger('click'), button.trigger('click')]);
            })
            .then(flushPromises)
            .then(() => {
                expect(patches()).toHaveLength(1);
                expect(contractRequest(schemas.UpdateUserByIdBody, patches()[0]?.data)).toEqual({
                    imageUrl: null
                });
            });
    });

    it('shows the reload offer when the removal is answered 412', () => {
        loadedUser = withPicture();
        vi.spyOn(useDialogStore(), 'confirm').mockResolvedValue(true);
        vi.mocked(orvalMutator).mockImplementation((config: { url?: string; method?: string }) =>
            config.method === 'PATCH'
                ? // eslint-disable-next-line @typescript-eslint/prefer-promise-reject-errors -- the API's error ENVELOPE is this client's rejection contract
                  Promise.reject(
                      aProblem(412, [
                          { code: 'PRECONDITION_FAILED', message: 'Precondition failed' }
                      ])
                  )
                : Promise.resolve(parseOrvalFixture(config.method, config.url, loadedUser))
        );
        const wrapper = mountPage();

        return flushPromises()
            .then(() => wrapper.get('[data-test=user-edit-avatar-remove]').trigger('click'))
            .then(flushPromises)
            .then(() => {
                expect(wrapper.find('[data-test=user-edit-reload-latest]').exists()).toBe(true);
            });
    });
});

/** Types a new name, picks a role and presses Save: the role question is then open. */
const pressSaveWithRole = (wrapper: ReturnType<typeof mountPage>) =>
    flushPromises()
        .then(() => wrapper.get('[data-test=user-edit-username] input').setValue('ada2'))
        .then(() => chooseManager(wrapper))
        .then(() => wrapper.get('form').trigger('submit'))
        .then(flushPromises);

/** Moves the route to another person, then lets the page settle. */
const moveOn = (wrapper: ReturnType<typeof mountPage>) =>
    wrapper.setProps({ id: 'u2' }).then(flushPromises);

/**
 * The page stays mounted across a same-route change (`/users/u1/edit` to `/users/u2/edit`), so an
 * id read after a question or a call would act on the next person.
 */
describe('UserEdit — the route moves on while an answer is awaited', () => {
    it('saves to the person the button was pressed for, though the role question is open', () => {
        const wrapper = mountPage();

        return pressSaveWithRole(wrapper)
            .then(() => moveOn(wrapper))
            .then(() =>
                emitOn(wrapper.findComponent(UserAccessDialog), 'confirm', { role: 'manager' })
            )
            .then(flushPromises)
            .then(() => {
                expect(writes()).toEqual(['PATCH /users/u1', 'POST /users/u1/assign-role']);
            });
    });

    it('gives the role to the same person, though the profile save is still in flight', () => {
        const held = Promise.withResolvers<undefined>();
        vi.mocked(orvalMutator).mockImplementation((config: { url?: string; method?: string }) => {
            const answer = parseOrvalFixture(config.method, config.url, loadedUser);
            return config.method === 'PATCH'
                ? held.promise.then(() => answer)
                : Promise.resolve(answer);
        });
        const wrapper = mountPage();

        return pressSaveWithRole(wrapper)
            .then(() =>
                emitOn(wrapper.findComponent(UserAccessDialog), 'confirm', { role: 'manager' })
            )
            .then(flushPromises)
            .then(() => moveOn(wrapper))
            .then(() => held.resolve(undefined))
            .then(flushPromises)
            .then(() => {
                expect(writes()).toEqual(['PATCH /users/u1', 'POST /users/u1/assign-role']);
            });
    });

    it('removes the picture of the person it was asked for', () => {
        loadedUser = withPicture();
        const held = Promise.withResolvers<boolean>();
        vi.spyOn(useDialogStore(), 'confirm').mockReturnValue(held.promise);
        const wrapper = mountPage();

        return flushPromises()
            .then(() => wrapper.get('[data-test=user-edit-avatar-remove]').trigger('click'))
            .then(() => moveOn(wrapper))
            .then(() => held.resolve(true))
            .then(flushPromises)
            .then(() => {
                expect(writes()).toEqual(['PATCH /users/u1']);
            });
    });

    it('deactivates the person the button was pressed for', () => {
        const wrapper = mountPage();

        return flushPromises()
            .then(() => wrapper.get('[data-test=user-edit-deactivate]').trigger('click'))
            .then(flushPromises)
            .then(() => moveOn(wrapper))
            .then(() =>
                emitOn(wrapper.findComponent(UserAccessDialog), 'confirm', { active: false })
            )
            .then(flushPromises)
            .then(() => {
                expect(writes()).toEqual(['POST /users/u1/deactivate']);
            });
    });
});

describe('UserEdit — the language list', () => {
    /** One the API added at runtime has no `generic.<code>` entry. */
    it('names a language that has no dictionary entry, never the raw key', () => {
        supportedLanguages.push('fr');
        onTestFinished(() => {
            supportedLanguages.splice(supportedLanguages.indexOf('fr'), 1);
        });
        const wrapper = mountPage();

        return flushPromises().then(() => {
            const select = wrapper
                .findAllComponents(VSelect)
                .find((candidate) => candidate.attributes('data-test') === 'user-edit-locale');
            expect(select?.props('items')).toContainEqual({ value: 'fr', title: 'French' });
        });
    });
});

describe('UserEdit — the account could not be loaded', () => {
    it('shows no form while retries fail, and the filled form once one works', () => {
        queryClient.clear();
        let down = true;
        vi.mocked(orvalMutator).mockImplementation((config: { url?: string; method?: string }) =>
            down
                ? // eslint-disable-next-line @typescript-eslint/prefer-promise-reject-errors -- the API's error ENVELOPE is this client's rejection contract
                  Promise.reject(aProblem(500, [{ code: 'INTERNAL', message: 'Server error' }]))
                : Promise.resolve(parseOrvalFixture(config.method, config.url, loadedUser))
        );
        const wrapper = mountPage();
        const failed = () => wrapper.find('[data-test=item-load-failed]').exists();
        const retry = () =>
            wrapper.get('[data-test=item-retry]').trigger('click').then(flushPromises);

        return flushPromises()
            .then(retry)
            .then(() => {
                expect(failed()).toBe(true);
                expect(wrapper.find('form').exists()).toBe(false);
                down = false;
                return retry();
            })
            .then(() => {
                expect(failed()).toBe(false);
                expect(name(wrapper)).toBe(loadedUser.username);
            });
    });
});

/** What the toasts say. */
const toasts = () => useNotificationsStore().history.map(({ message }) => message);

/** Signs in an admin: a late failure is told to the person who was looking, and to nobody else. */
const signInOperator = () => {
    queryClient.clear();
    signInForTest();
    useSessionStore().viewer = { id: 'operator1', email: 'operator@example.com', role: 'admin' };
};

/**
 * Loads the page, presses, leaves while the write travels, then has it refused.
 *
 * @param press - What the admin does before leaving.
 * @param refusal - What the write is then answered with.
 * @returns What was toasted.
 */
const refuseAfterLeaving = (
    press: (wrapper: ReturnType<typeof mountPage>) => Promise<unknown>,
    refusal: ReturnType<typeof aProblem>
) => {
    const write = Promise.withResolvers<never>();
    vi.mocked(orvalMutator).mockImplementation((config: { url?: string; method?: string }) =>
        config.method === 'GET'
            ? Promise.resolve(parseOrvalFixture(config.method, config.url, loadedUser))
            : write.promise
    );
    const wrapper = mountPage();
    return flushPromises()
        .then(() => press(wrapper))
        .then(flushPromises)
        .then(() => {
            wrapper.unmount();
            write.reject(refusal);
            return flushPromises();
        })
        .then(toasts);
};

describe('UserEdit — a write refused after the page was left', () => {
    beforeEach(signInOperator);

    it('names the action when a deactivation fails', () =>
        refuseAfterLeaving(
            (wrapper) =>
                wrapper
                    .get('[data-test=user-edit-deactivate]')
                    .trigger('click')
                    .then(flushPromises)
                    .then(() =>
                        emitOn(wrapper.findComponent(UserAccessDialog), 'confirm', {
                            active: false
                        })
                    ),
            aProblem(500, [{ code: 'INTERNAL', message: 'Server error' }])
        ).then((told) => {
            expect(told).toEqual(['The user could not be deactivated.']);
        }));

    it('tells a field refusal of a save, which has no field left to sit under', () =>
        refuseAfterLeaving(
            (wrapper) =>
                wrapper
                    .get('[data-test=user-edit-username] input')
                    .setValue('ada2')
                    .then(() => wrapper.get('form').trigger('submit')),
            aProblem(422, [{ code: 'VALIDATION_ERROR', message: 'Taken', field: 'username' }])
        ).then((told) => {
            expect(told).toEqual(['The user could not be saved.']);
        }));
});

/** Clears the phone, picks a picture and a role, saves and confirms the role. */
const saveAll = (wrapper: ReturnType<typeof mountPage>) =>
    wrapper
        .get('[data-test=user-edit-phone] input')
        .setValue('')
        .then(() => {
            emitOn(
                wrapper.findComponent(FormImageUpload),
                'update:modelValue',
                new File(['x'], 'ada.png', { type: 'image/png' })
            );
            return chooseManager(wrapper);
        })
        .then(() => wrapper.get('form').trigger('submit'))
        .then(flushPromises)
        .then(() => emitOn(wrapper.findComponent(UserAccessDialog), 'confirm', { role: 'manager' }))
        .then(flushPromises);

describe('UserEdit — the profile saves and the role is refused', () => {
    /** The server takes the `PATCH`, which clears the phone, and refuses the role. */
    beforeEach(() => {
        signInOperator();
        loadedUser = USER_WITH_CONTACT;
        vi.mocked(orvalMutator).mockImplementation((config: { url?: string; method?: string }) => {
            if (config.method === 'POST')
                // eslint-disable-next-line @typescript-eslint/prefer-promise-reject-errors -- the API's error ENVELOPE is this client's rejection contract
                return Promise.reject(
                    aProblem(403, [{ code: 'FORBIDDEN', message: 'Not your role to give' }])
                );
            if (config.method === 'PATCH') {
                const { phone: _cleared, ...rest } = USER_WITH_CONTACT;
                loadedUser = rest;
            }
            return Promise.resolve(parseOrvalFixture(config.method, config.url, loadedUser));
        });
    });

    it('keeps the refusal on screen, with no warning of a colleague’s change', () => {
        const wrapper = mountPage();

        return flushPromises()
            .then(() => saveAll(wrapper))
            .then(() => {
                expect(wrapper.get('[data-test=user-edit-submit-error]').text()).toContain(
                    'Not your role to give'
                );
                expect(wrapper.find('[data-test=user-edit-reload-latest]').exists()).toBe(false);
            });
    });

    it('sends the picture once, though the role is tried again', () => {
        const wrapper = mountPage();

        return flushPromises()
            .then(() => saveAll(wrapper))
            .then(() => wrapper.get('form').trigger('submit'))
            .then(flushPromises)
            .then(() =>
                emitOn(wrapper.findComponent(UserAccessDialog), 'confirm', { role: 'manager' })
            )
            .then(flushPromises)
            .then(() => {
                expect(postsTo('/users/u1/assign-role')).toHaveLength(2);
                // The upload is the multipart one; the cleared phone travels beside it, in JSON.
                expect(patches().filter(({ data }) => data instanceof FormData)).toHaveLength(1);
            });
    });
});

const NOT_SENT = 'You left the page, so the role was not changed.';

/** Picks a role, saves and confirms it; `changeName` also changes a detail, sent first. */
const saveRole = (wrapper: ReturnType<typeof mountPage>, changeName: boolean) =>
    flushPromises()
        .then(() =>
            changeName
                ? wrapper.get('[data-test=user-edit-username] input').setValue('ada2')
                : undefined
        )
        .then(() => chooseManager(wrapper))
        .then(() => wrapper.get('form').trigger('submit'))
        .then(flushPromises)
        .then(() => {
            emitOn(wrapper.findComponent(UserAccessDialog), 'confirm', { role: 'manager' });
        });

describe('UserEdit — a new role and a page that is left', () => {
    beforeEach(signInOperator);

    it('keeps the role back when the details answer after it, and says so once', () => {
        const details = Promise.withResolvers<undefined>();
        vi.mocked(orvalMutator).mockImplementation((config: { url?: string; method?: string }) => {
            const answer = parseOrvalFixture(config.method, config.url, loadedUser);
            return config.method === 'PATCH'
                ? details.promise.then(() => answer)
                : Promise.resolve(answer);
        });
        const wrapper = mountPage();

        return saveRole(wrapper, true)
            .then(flushPromises)
            .then(() => {
                expect(patches()).toHaveLength(1);
                wrapper.unmount();
                details.resolve(undefined);
                return flushPromises();
            })
            .then(() => {
                expect(postsTo('/users/u1/assign-role')).toHaveLength(0);
                expect(toasts()).toEqual([NOT_SENT]);
            });
    });

    it('keeps it back when only the role was changed', () => {
        const wrapper = mountPage();

        return saveRole(wrapper, false)
            .then(() => {
                wrapper.unmount();
                return flushPromises();
            })
            .then(() => {
                expect(postsTo('/users/u1/assign-role')).toHaveLength(0);
                expect(toasts()).toEqual([NOT_SENT]);
            });
    });

    it('sends it as usual to a page that is still there', () => {
        const wrapper = mountPage();

        return saveRole(wrapper, true)
            .then(flushPromises)
            .then(() => {
                expect(postsTo('/users/u1/assign-role')).toHaveLength(1);
                expect(toasts()).toEqual(['User updated successfully']);
            });
    });

    it('names the access change when the role is refused after the details were saved', () => {
        const role = Promise.withResolvers<never>();
        vi.mocked(orvalMutator).mockImplementation((config: { url?: string; method?: string }) =>
            config.method === 'POST'
                ? role.promise
                : Promise.resolve(parseOrvalFixture(config.method, config.url, loadedUser))
        );
        const wrapper = mountPage();

        return saveRole(wrapper, true)
            .then(flushPromises)
            .then(() => {
                expect(postsTo('/users/u1/assign-role')).toHaveLength(1);
                wrapper.unmount();
                role.reject(aProblem(403, [{ code: 'FORBIDDEN', message: 'Forbidden' }]));
                return flushPromises();
            })
            .then(() => {
                expect(toasts()).toEqual(["The user's access could not be changed."]);
            });
    });
});
