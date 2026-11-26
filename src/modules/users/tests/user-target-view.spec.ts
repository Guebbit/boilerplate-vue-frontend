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
import { i18n, loadLocale } from '@/i18n';
import vuetify from '@/ui/vuetify';
import { collectModuleRoutes } from '@/kernel/registry';
import { enabledModules } from '@/modules';
import { orvalMutator } from '@/infrastructure/http';
import { useSessionStore } from '@/infrastructure/session.ts';
import { wireModulesIntoCore } from '../../../../tests/support/unit/wire-modules.ts';
import { emitOn } from '../../../../tests/support/unit/mounted-vm.ts';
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
 * force-refetches afterwards. Any other method the test does not set up its own answer for
 * resolves with no body.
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
        // A role door answers with the user, which the store caches.
        const answer = config.url?.endsWith('-role') ? users[0] : undefined;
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
     * Support holds `update:User` and not `ban:User`: the edit is offered, and the dialog
     * opens for a role change with its active switch disabled.
     */
    it('offers Edit and the access dialog when only update is allowed, as for a support agent', () => {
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
