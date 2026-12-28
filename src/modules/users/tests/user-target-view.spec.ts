/**
 * @module
 * Mounts the real admin user-detail page against a real, memory-history router: every control is
 * gated by the row's own `actions` (the server's answer, key and rank together), there is no staff
 * control for a second factor, and the "Manage access" shortcut's confirm flow is driven through
 * a stubbed `UserAccessDialog` — its own picker/confirm behaviour is `user-access-dialog.spec.ts`'s
 * job.
 */
import { describe, expect, it, beforeEach, vi } from 'vitest';
import { flushPromises, mount } from '@vue/test-utils';
import { createPinia, setActivePinia } from 'pinia';
import { createRouter, createMemoryHistory, RouterView } from 'vue-router';
import UserTarget from '../views/UserTarget.vue';
import UserAccessDialog from '../components/UserAccessDialog.vue';
import CardMaterialStat from '@/ui/organisms/CardMaterialStat.vue';
import { i18n, loadLocale } from '@/i18n';
import vuetify from '@/ui/vuetify';
import { collectModuleRoutes } from '@/kernel/registry';
import { enabledModules } from '@/modules';
import { orvalMutator } from '@/infrastructure/http';
import { queryClient } from '@/infrastructure/query-client.ts';
import { useSessionStore } from '@/infrastructure/session.ts';
import { formatDateTime, formatDeadline } from '@/infrastructure/utils/formatters.ts';
import { wireModulesIntoCore } from '../../../../tests/support/unit/wire-modules.ts';
import { emitOn } from '../../../../tests/support/unit/mounted-vm.ts';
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
import { signInForTest } from '../../../../tests/support/unit/fake-session.ts';
import { useNotificationsStore } from '@guebbit/vue-toolkit';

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

/**
 * Queues GET responses in order, one per call — the initial load, then whatever a mutating action
 * force-refetches afterwards. Any other method answers with the first user, as the contract says
 * every user door does, except a DELETE, which has no body.
 *
 * @param users - One `User` fixture per expected GET, in call order.
 */
const queueGetResponses = (...users: ReturnType<typeof aUser>[]) => {
    let call = 0;
    vi.mocked(orvalMutator).mockImplementation((config: { url?: string; method?: string }) => {
        if (config.method === 'GET') {
            const user = users[Math.min(call, users.length - 1)];
            call += 1;
            return Promise.resolve(parseOrvalFixture(config.method, config.url, user));
        }
        const answer = config.method === 'DELETE' ? undefined : users[0];
        return Promise.resolve(parseOrvalFixture(config.method, config.url, answer));
    });
};

/**
 * Mounts the page for user `u1`, as the router would with `props: true` on `users/:id`.
 *
 * @returns The mounted wrapper.
 */
const mountPage = () =>
    mount(UserTarget, {
        props: { id: 'u1' },
        global: {
            plugins: [router, vuetify, i18n],
            /**
             * `UserAccessDialog`'s own picker/confirm behaviour is `user-access-dialog.spec.ts`'s
             * job; stubbing it here lets this suite drive its `confirm`/`cancel` events directly,
             * rather than fighting `v-dialog`'s teleport and lazy rendering in jsdom.
             */
            stubs: { UserAccessDialog: true }
        }
    });

/**
 * Signs in holding exactly these rules — the buttons under test are `update:User`'s.
 *
 * @param tenant - the packed tenant rules the viewer holds
 */
const signInHolding = (tenant: [string, string][]) => {
    const session = useSessionStore();
    signInForTest();
    session.viewer = { id: 'operator1', email: 'operator@example.com', role: 'admin' };
    session.setAbilities({ tenant, platform: [] });
};

beforeEach(() => {
    setActivePinia(createPinia());
    vi.clearAllMocks();
    signInHolding([['update', 'User']]);
    return loadLocale('en').then(() => router.push('/en/users/u1').then(() => router.isReady()));
});

/** What the signed-in admin may do to the account — the shape the server answers a row with. */

describe('User (detail page)', () => {
    /**
     * The row's `actions` is the whole answer: the manager reads users and may change none, a
     * support agent may edit a customer and may not ban, and nobody may touch an account at their
     * own level or above.
     */
    it('offers no Edit and no access button when the row allows neither update nor ban', () => {
        queueGetResponses(aUser({ id: 'u1', actions: NO_USER_ACTIONS }));
        const wrapper = mountPage();

        return flushPromises().then(() => {
            expect(wrapper.find('[data-test=user-manage-access]').exists()).toBe(false);
            expect(wrapper.find('[data-test=user-go-to-edit]').exists()).toBe(false);
        });
    });

    it('offers Edit and the access button when the row allows them', () => {
        queueGetResponses(aUser({ id: 'u1', actions: ALL_USER_ACTIONS }));
        const wrapper = mountPage();

        return flushPromises().then(() => {
            expect(wrapper.find('[data-test=user-manage-access]').exists()).toBe(true);
            expect(wrapper.find('[data-test=user-go-to-edit]').exists()).toBe(true);
        });
    });

    /**
     * A row allowing `update` and `assignRole` and no status move: the edit is offered, and the
     * dialog opens for a role change with its active switch disabled. No shipped staff role has
     * this shape: support holds `update:User` and no `assign:Role`.
     */
    it('offers Edit and the access dialog when the row allows an edit and a role change', () => {
        queueGetResponses(
            aUser({ id: 'u1', actions: userActionsOf({ update: true, assignRole: true }) })
        );
        const editOnly = mountPage();

        return flushPromises().then(() => {
            expect(editOnly.find('[data-test=user-go-to-edit]').exists()).toBe(true);
            expect(editOnly.find('[data-test=user-manage-access]').exists()).toBe(true);
        });
    });

    // A credential is its owner's alone: the strip button is gone for good, whatever the row says.
    it('has no control for a second factor, even on an account that has one', () => {
        queueGetResponses(
            aUser({
                id: 'u1',
                actions: ALL_USER_ACTIONS,
                twoFactorEnabledAt: '2026-01-01T00:00:00.000Z'
            })
        );
        const wrapper = mountPage();

        return flushPromises().then(() => {
            expect(wrapper.find('[data-test=user-disable-two-factor]').exists()).toBe(false);
        });
    });

    it('opens the access dialog for the loaded user, and sends only what it confirms', () => {
        queueGetResponses(
            aUser({
                id: 'u1',
                username: 'ada',
                role: 'customer',
                active: true,
                actions: ALL_USER_ACTIONS
            })
        );
        const wrapper = mountPage();

        return flushPromises()
            .then(() => wrapper.get('[data-test=user-manage-access]').trigger('click'))
            .then(flushPromises)
            .then(() => {
                const dialog = wrapper.getComponent(UserAccessDialog);
                expect(dialog.props('target')).toEqual({
                    id: 'u1',
                    name: 'ada',
                    role: 'customer',
                    active: true,
                    actions: ALL_USER_ACTIONS
                });
                /**
                 * `UserAccessDialog` itself decides which fields changed; this stub simulates it
                 * having decided on a role AND a status change.
                 */
                emitOn(dialog, 'confirm', { role: 'manager', active: false });
            })
            .then(flushPromises)
            .then(() => {
                const calls = vi.mocked(orvalMutator).mock.calls.map(([config]) => config);
                // Neither the role nor the status is a field of the PATCH: each has its own endpoint.
                expect(calls.some((config) => config.method === 'PATCH')).toBe(false);
                const door = calls.find((config) => config.url === '/users/u1/assign-role');
                expect(door).toMatchObject({ method: 'POST' });
                expect(contractRequest(schemas.AssignUserRoleBody, door?.data)).toEqual({
                    role: 'manager'
                });
                expect(calls).toContainEqual(
                    expect.objectContaining({ url: '/users/u1/deactivate', method: 'POST' })
                );
            });
    });

    it('does nothing when the access dialog is canceled', () => {
        queueGetResponses(
            aUser({
                id: 'u1',
                username: 'ada',
                role: 'customer',
                active: true,
                actions: ALL_USER_ACTIONS
            })
        );
        const wrapper = mountPage();

        return flushPromises()
            .then(() => wrapper.get('[data-test=user-manage-access]').trigger('click'))
            .then(flushPromises)
            .then(() => emitOn(wrapper.getComponent(UserAccessDialog), 'cancel'))
            .then(flushPromises)
            .then(() => {
                expect(
                    vi.mocked(orvalMutator).mock.calls.some(([config]) => config.method === 'PATCH')
                ).toBe(false);
            });
    });
});

describe('User (detail page) — the personal tokens button', () => {
    it("opens the staff token list on this user, for a viewer who may read everyone's", () => {
        signInHolding([['readAll', 'PersonalToken']]);
        queueGetResponses(aUser({ id: 'u1', actions: NO_USER_ACTIONS }));
        const wrapper = mountPage();

        return flushPromises().then(() => {
            expect(wrapper.get('[data-test=user-personal-tokens]').attributes('href')).toBe(
                '/en/personal-tokens?owner=u1'
            );
        });
    });

    it('is absent without that rule', () => {
        queueGetResponses(aUser({ id: 'u1', actions: NO_USER_ACTIONS }));
        const wrapper = mountPage();

        return flushPromises().then(() => {
            expect(wrapper.find('[data-test=user-personal-tokens]').exists()).toBe(false);
        });
    });
});

describe('User (detail page) — the account state staff see', () => {
    /** Every state tile the page can show, by its `data-test`. */
    const TILES = [
        'user-verified',
        'user-locale',
        'user-erases-on',
        'user-two-factor-since',
        'user-terms',
        'user-analytics-consent'
    ];

    /**
     * Which of {@link TILES} the page renders.
     *
     * @param wrapper - the mounted page
     * @returns the `data-test` of each tile found, in page order
     */
    const shownTiles = (wrapper: ReturnType<typeof mountPage>) =>
        TILES.filter((tile) => wrapper.find(`[data-test=${tile}]`).exists());

    it('shows every tile with its value on a full record', () => {
        queueGetResponses(
            aUser({
                id: 'u1',
                updatedAt: '2026-03-01T10:00:00.000Z',
                verifiedAt: '2026-01-02T10:00:00.000Z',
                locale: 'it',
                purgeAt: '2026-12-31T10:00:00.000Z',
                twoFactorEnabledAt: '2026-02-01T10:00:00.000Z',
                termsAcceptedAt: '2026-01-03T10:00:00.000Z',
                termsVersion: 'v3',
                analyticsConsent: false,
                analyticsConsentAt: '2026-01-04T10:00:00.000Z'
            })
        );
        const wrapper = mountPage();

        return flushPromises().then(() => {
            expect(shownTiles(wrapper)).toEqual(TILES);
            expect(wrapper.get('[data-test=user-verified]').text()).not.toContain(
                i18n.global.t('user-target-page.value-not-verified')
            );
            expect(wrapper.get('[data-test=user-locale]').text()).toContain(
                i18n.global.t('generic.it')
            );
            expect(wrapper.get('[data-test=user-verified]').text()).toContain(
                formatDateTime('2026-01-02T10:00:00.000Z')
            );
            expect(wrapper.get('[data-test=user-erases-on]').text()).toContain(
                formatDeadline('2026-12-31T10:00:00.000Z')
            );
            expect(wrapper.get('[data-test=user-two-factor-since]').text()).toContain(
                formatDateTime('2026-02-01T10:00:00.000Z')
            );
            expect(wrapper.get('[data-test=user-terms]').text()).toContain('v3');
            expect(wrapper.get('[data-test=user-terms]').text()).toContain(
                formatDateTime('2026-01-03T10:00:00.000Z')
            );
            // A refusal is dated too: it reads as the answer, never as "agreed on".
            const consent = wrapper.get('[data-test=user-analytics-consent]').text();
            expect(consent).toContain(i18n.global.t('user-target-page.value-consent-no'));
            expect(consent).toContain(formatDateTime('2026-01-04T10:00:00.000Z'));
        });
    });

    /** A language the API added at runtime has no `generic.<code>` entry: it reads as a name, never the raw key. */
    it('names a language that has no dictionary entry, never the raw key', () => {
        queueGetResponses(aUser({ id: 'u1', updatedAt: '2026-03-01T10:00:00.000Z', locale: 'fr' }));
        const wrapper = mountPage();

        return flushPromises().then(() => {
            const text = wrapper.get('[data-test=user-locale]').text();
            expect(text).not.toContain('generic.fr');
            expect(text).toContain('French');
        });
    });

    it('shows only "Not verified" on a bare record', () => {
        queueGetResponses(aUser({ id: 'u1', updatedAt: '2026-03-01T10:00:00.000Z' }));
        const wrapper = mountPage();

        return flushPromises().then(() => {
            expect(shownTiles(wrapper)).toEqual(['user-verified']);
            expect(wrapper.get('[data-test=user-verified]').text()).toContain(
                i18n.global.t('user-target-page.value-not-verified')
            );
        });
    });

    /**
     * The list's partial row has no `updatedAt`: before the full record lands, a verified user
     * must not flash "Not verified".
     */
    it('shows no verified tile until the full record has landed', () => {
        queueGetResponses(aUser({ id: 'u1', purgeAt: '2026-12-31T10:00:00.000Z' }));
        const wrapper = mountPage();

        return flushPromises().then(() => {
            expect(shownTiles(wrapper)).toEqual(['user-erases-on']);
        });
    });

    it('shows no tile for a private field the staff reader is not meant to see', () => {
        queueGetResponses(
            aUser({
                id: 'u1',
                updatedAt: '2026-03-01T10:00:00.000Z',
                pendingEmail: 'secret-new@example.com',
                phone: '+15550100',
                website: 'https://ada.example.com'
            })
        );
        const wrapper = mountPage();

        return flushPromises().then(() => {
            const text = wrapper.text();
            expect(text).not.toContain('secret-new@example.com');
            expect(text).not.toContain('+15550100');
            expect(text).not.toContain('ada.example.com');
        });
    });
});

describe('User (detail page) — the account could not be loaded', () => {
    it('says so while retries fail, and shows the account once one works', () => {
        queryClient.clear();
        let down = true;
        vi.mocked(orvalMutator).mockImplementation((config: { url?: string; method?: string }) =>
            down
                ? // eslint-disable-next-line @typescript-eslint/prefer-promise-reject-errors -- the API's error ENVELOPE is this client's rejection contract
                  Promise.reject(aProblem(500, [{ code: 'INTERNAL', message: 'Server error' }]))
                : Promise.resolve(
                      parseOrvalFixture(
                          config.method,
                          config.url,
                          aUser({ id: 'u1', username: 'ada' })
                      )
                  )
        );
        const wrapper = mountPage();
        const failed = () => wrapper.find('[data-test=item-load-failed]').exists();
        const retry = () =>
            wrapper.get('[data-test=item-retry]').trigger('click').then(flushPromises);

        return flushPromises()
            .then(retry)
            .then(() => {
                expect(failed()).toBe(true);
                down = false;
                return retry();
            })
            .then(() => {
                expect(failed()).toBe(false);
                expect(wrapper.text()).toContain('ada');
            });
    });
});

describe('User (detail page) — an access change refused after the page was left', () => {
    it('names the action', () => {
        queryClient.clear();
        useSessionStore().viewer = {
            id: 'operator1',
            email: 'operator@example.com',
            role: 'admin'
        };
        const write = Promise.withResolvers<never>();
        vi.mocked(orvalMutator).mockImplementation((config: { url?: string; method?: string }) =>
            config.method === 'GET'
                ? Promise.resolve(
                      parseOrvalFixture(
                          config.method,
                          config.url,
                          aUser({ id: 'u1', actions: ALL_USER_ACTIONS })
                      )
                  )
                : write.promise
        );
        const wrapper = mountPage();

        return flushPromises()
            .then(() => wrapper.get('[data-test=user-manage-access]').trigger('click'))
            .then(flushPromises)
            .then(() =>
                emitOn(wrapper.findComponent(UserAccessDialog), 'confirm', { active: false })
            )
            .then(flushPromises)
            .then(() => {
                wrapper.unmount();
                write.reject(aProblem(500, [{ code: 'INTERNAL', message: 'Server error' }]));
                return flushPromises();
            })
            .then(() => {
                expect(useNotificationsStore().history.map(({ message }) => message)).toEqual([
                    "The user's access could not be changed."
                ]);
            });
    });
});

/** What the "Active" tile reads. */
const statusOf = (wrapper: ReturnType<typeof mountPage>): unknown =>
    wrapper
        .findAllComponents(CardMaterialStat)
        .find((tile) => tile.props('title') === i18n.global.t('user-target-page.label-active'))
        ?.props('value');

describe('User (detail page) — a deleted account', () => {
    it.each([
        { active: true, label: 'Deleted' },
        { active: false, label: 'Deleted · Disabled' }
    ])('says so, with active $active', ({ active, label }) => {
        queueGetResponses(aUser({ id: 'u1', active, deletedAt: '2026-10-01T00:00:00.000Z' }));
        const wrapper = mountPage();

        return flushPromises().then(() => {
            expect(statusOf(wrapper)).toBe(label);
        });
    });
});
