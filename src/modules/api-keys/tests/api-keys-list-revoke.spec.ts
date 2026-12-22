/**
 * @module
 * The revoke question of the credentials list carries a link to the audit trail filtered on that
 * key, only when the visitor may read the trail and this build has the route.
 */
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { flushPromises, mount } from '@vue/test-utils';
import { createPinia, setActivePinia } from 'pinia';
import { createMemoryHistory, createRouter, RouterView } from 'vue-router';
import ApiKeysList from '../views/ApiKeysList.vue';
import { i18n, loadLocale } from '@/i18n';
import vuetify from '@/ui/vuetify';
import { useDialogStore, type DialogRequest } from '@/ui/dialog.ts';
import { useSessionStore } from '@/infrastructure/session.ts';
import { collectModuleRoutes } from '@/kernel/registry';
import { enabledModules } from '@/modules';
import { wireModulesIntoCore } from '../../../../tests/support/unit/wire-modules.ts';
import { signInForTest } from '../../../../tests/support/unit/fake-session.ts';

wireModulesIntoCore();

/** One active key the visitor may revoke; its stored audit name is `sk_` + `publicPrefix`. */
const KEY = {
    id: 'k1',
    name: 'CI key',
    publicPrefix: 'a1b2c3d4',
    status: 'active',
    permissions: ['read:Product'],
    expiresAt: '2027-01-01T00:00:00.000Z',
    createdAt: '2026-12-01T00:00:00.000Z',
    updatedAt: '2026-12-01T00:00:00.000Z',
    actions: { revoke: true }
};

vi.mock('@api', async (importOriginal) => ({
    ...(await importOriginal<Record<string, unknown>>()),
    listApiKeys: vi.fn(() =>
        Promise.resolve({ items: [KEY], meta: { totalItems: 1 }, maxExpiresAt: undefined })
    )
}));

/** A router over the module routes, without the audit route when `withAudit` is false. */
const makeRouter = (withAudit: boolean) =>
    createRouter({
        history: createMemoryHistory(),
        routes: [
            {
                path: '/:locale',
                component: RouterView,
                children: collectModuleRoutes(enabledModules).filter(
                    (route) => withAudit || route.name !== 'AuditLog'
                )
            }
        ]
    });

/**
 * Signs in, with or without `read:AuditLog`.
 *
 * @param canReadAuditLog - Whether to hold the ability the link is gated on.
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
 * Opens the list, clicks the key's revoke button and returns the request the dialog got.
 *
 * @param router - The router the list mounts under.
 * @returns What `confirm` was asked.
 */
const askRevoke = (router: ReturnType<typeof makeRouter>) => {
    const confirm = vi.fn((_request: DialogRequest) => Promise.resolve(false));
    useDialogStore().confirm = confirm;
    return router
        .push('/en/api-keys')
        .then(() => {
            const wrapper = mount(ApiKeysList, { global: { plugins: [router, vuetify, i18n] } });
            return flushPromises().then(() => wrapper);
        })
        .then((wrapper) => wrapper.get('[data-test=row-revoke]').trigger('click'))
        .then(() => flushPromises())
        .then(() => {
            expect(confirm).toHaveBeenCalledTimes(1);
            // The mock's one call is the request `useRowActions` built: `{ message, color, link? }`.
            return confirm.mock.calls[0]?.[0];
        });
};

beforeEach(() => {
    vi.clearAllMocks();
    setActivePinia(createPinia());
    return loadLocale('en');
});

describe('ApiKeysList revoke question', () => {
    it('says what a revoke leaves running and who is told, whoever asks', () => {
        signIn(false);

        return askRevoke(makeRouter(true)).then((request) => {
            expect(request?.message).toBe(
                'Revoke CI key? Anything still using it will stop authenticating immediately. What it already set up, such as a webhook, keeps running. Its owner and the other people who manage keys are told by email.'
            );
        });
    });

    it("links to the trail filtered on the key's stored name, for a visitor who may read it", () => {
        signIn(true);
        const router = makeRouter(true);

        return askRevoke(router).then((request) => {
            const link = request?.link;
            if (!link) throw new Error('the revoke question carries no link');
            expect(router.resolve(link.to).fullPath).toBe('/en/audit?audit-credential=sk_a1b2c3d4');
            expect(link.label).toBe('Recorded actions of this key (opens in a new tab)');
            expect(link.note).toContain('an empty list does not prove the key is safe');
        });
    });

    it('carries no link without read:AuditLog', () => {
        signIn(false);

        return askRevoke(makeRouter(true)).then((request) => {
            expect(request).not.toHaveProperty('link');
        });
    });

    it('carries no link on a build without the audit route', () => {
        signIn(true);

        return askRevoke(makeRouter(false)).then((request) => {
            expect(request).not.toHaveProperty('link');
        });
    });
});
