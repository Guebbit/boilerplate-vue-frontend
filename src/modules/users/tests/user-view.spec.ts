/**
 * @module
 * Mounts the real user detail page against a real, memory-history router. Scoped to one thing:
 * the "History" link only renders for a visitor who actually holds `read:AuditLog` (CASL subject
 * `AuditLog`).
 * `watchUser` is stubbed so the store's own fetch never runs; the watcher answers the record
 * instead.
 */
import { describe, expect, it, beforeEach, vi } from 'vitest';
import { mount } from '@vue/test-utils';
import { createPinia, setActivePinia } from 'pinia';
import { computed } from 'vue';
import { createRouter, createMemoryHistory, RouterView } from 'vue-router';
import User from '../views/UserTarget.vue';
import { useUsersStore } from '../store';
import { useSessionStore } from '@/infrastructure/session.ts';
import { i18n, loadLocale } from '@/i18n';
import vuetify from '@/ui/vuetify';
import { collectModuleRoutes } from '@/kernel/registry';
import { enabledModules } from '@/modules';
import { wireModulesIntoCore } from '../../../../tests/support/unit/wire-modules.ts';
import { noopWatchHandle } from '../../../../tests/support/unit/watch-handle.ts';
import type { User as UserType } from '@types';
import { NO_USER_ACTIONS } from '../../../../tests/support/unit/fixtures-users.ts';
import { signInForTest } from '../../../../tests/support/unit/fake-session.ts';

wireModulesIntoCore();

/**
 * The real app router, scoped to the modules this test suite enables — so `{ name: 'AuditLog' }`
 * resolves to the real route the "History" link points at.
 */
const router = createRouter({
    history: createMemoryHistory(),
    routes: [
        { path: '/:locale', component: RouterView, children: collectModuleRoutes(enabledModules) }
    ]
});

/** A user record, everything but `id` fixed. */
const A_USER: UserType = {
    id: 'u1',
    email: 'ada@example.com',
    username: 'ada',
    role: 'admin',
    active: true,
    actions: NO_USER_ACTIONS,
    createdAt: '2026-01-01T00:00:00.000Z',
    updatedAt: '2026-01-01T00:00:00.000Z'
};

/** The watcher's handle of a page whose record is {@link A_USER}: nothing is read. */
const loadedHandle = () => ({
    ...noopWatchHandle<UserType>(),
    data: computed(() => A_USER)
});

/**
 * Grants (or withholds) `read:AuditLog`, the ability the "History" link is gated on.
 *
 * @param canReadAuditLog - Whether to hold the ability.
 */
const signIn = (canReadAuditLog: boolean) => {
    const session = useSessionStore();
    signInForTest();
    session.viewer = { id: 'operator1', email: 'operator@example.com', role: 'admin' };
    session.setAbilities({
        tenant: canReadAuditLog ? [['read', 'AuditLog']] : [],
        platform: []
    });
};

/**
 * Mounts the detail page with {@link A_USER} as the record its watcher answers.
 *
 * @returns The mounted wrapper.
 */
const mountUser = () => {
    const store = useUsersStore();
    vi.spyOn(store, 'watchUser').mockImplementation(() => loadedHandle());
    store.addUser(A_USER);

    return mount(User, {
        props: { id: A_USER.id },
        global: {
            plugins: [router, vuetify, i18n]
        }
    });
};

beforeEach(() => {
    setActivePinia(createPinia());
    return loadLocale('en').then(() => router.push('/en/users/u1').then(() => router.isReady()));
});

describe('the "History" link', () => {
    it('is absent for a visitor with no read:AuditLog', () => {
        signIn(false);
        const wrapper = mountUser();

        expect(wrapper.find('[data-test=user-history]').exists()).toBe(false);
    });

    it("links to the tenant audit trail, filtered to this user's id, for a visitor who holds it", () => {
        signIn(true);
        const wrapper = mountUser();

        const link = wrapper.get('[data-test=user-history]');
        expect(link.attributes('href')).toBe('/en/audit?target=u1');
    });

    it('stays absent on a build with no observability module, even for a visitor who holds the ability', () => {
        /**
         * `observability` is not one of `users`' declared `dependsOn` reaches, so `AuditLog` is
         * guarded by `router.hasRoute` rather than assumed — a build missing the module must not
         * throw.
         */
        const noAdminRouter = createRouter({
            history: createMemoryHistory(),
            routes: [
                {
                    path: '/:locale',
                    component: RouterView,
                    children: collectModuleRoutes(
                        enabledModules.filter((appModule) => appModule.name !== 'observability')
                    )
                }
            ]
        });

        signIn(true);
        const store = useUsersStore();
        vi.spyOn(store, 'watchUser').mockImplementation(() => loadedHandle());
        store.addUser(A_USER);

        return noAdminRouter
            .push('/en/users/u1')
            .then(() => noAdminRouter.isReady())
            .then(() => {
                const wrapper = mount(User, {
                    props: { id: A_USER.id },
                    global: {
                        plugins: [noAdminRouter, vuetify, i18n]
                    }
                });

                expect(wrapper.find('[data-test=user-history]').exists()).toBe(false);
            });
    });
});
