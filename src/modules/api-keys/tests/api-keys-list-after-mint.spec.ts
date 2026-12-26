/**
 * @module
 * A key minted after the list was read shows on the next open of the list: the list asks again
 * instead of showing the page it kept.
 */
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { flushPromises, mount } from '@vue/test-utils';
import { createPinia, setActivePinia } from 'pinia';
import { createMemoryHistory, createRouter, RouterView } from 'vue-router';
import { createApiKey, listApiKeys } from '@api';
import ApiKeysList from '../views/ApiKeysList.vue';
import { useApiKeysStore } from '../store.ts';
import { i18n, loadLocale } from '@/i18n';
import vuetify from '@/ui/vuetify';
import { collectModuleRoutes } from '@/kernel/registry';
import { enabledModules } from '@/modules';
import { wireModulesIntoCore } from '../../../../tests/support/unit/wire-modules.ts';
import { signInForTest } from '../../../../tests/support/unit/fake-session.ts';

wireModulesIntoCore();

vi.mock('@api', async (importOriginal) => ({
    ...(await importOriginal<Record<string, unknown>>()),
    listApiKeys: vi.fn(),
    createApiKey: vi.fn()
}));

/** The key minted between the two opens. */
const KEY = {
    id: 'k1',
    name: 'Minted afterwards',
    publicPrefix: 'a1b2c3d4',
    permissions: ['readAll:Locale'],
    expiresAt: '2027-01-01T00:00:00.000Z',
    createdAt: '2026-12-01T00:00:00.000Z',
    updatedAt: '2026-12-01T00:00:00.000Z'
};

/** A list answer holding `items`. */
const page = (items: unknown[]) => ({
    items,
    maxExpiresAt: '2099-01-01T00:00:00.000Z',
    meta: { page: 1, pageSize: 10, totalItems: items.length, totalPages: 1 }
});

const router = createRouter({
    history: createMemoryHistory(),
    routes: [
        { path: '/:locale', component: RouterView, children: collectModuleRoutes(enabledModules) }
    ]
});

/** Mounts the list and returns it once its read landed. */
const open = () => {
    const wrapper = mount(ApiKeysList, { global: { plugins: [router, vuetify, i18n] } });
    return flushPromises().then(() => wrapper);
};

beforeEach(() => {
    setActivePinia(createPinia());
    signInForTest();
    return loadLocale('en').then(() => router.push('/en/api-keys'));
});

describe('ApiKeysList after a mint', () => {
    it('shows the new key on the next open', () => {
        vi.mocked(listApiKeys).mockResolvedValue(page([]) as never);
        vi.mocked(createApiKey).mockResolvedValue({ ...KEY, secret: 'sk_a1b2c3d4_secret' });

        return open()
            .then((wrapper) => {
                expect(wrapper.text()).not.toContain(KEY.name);
                wrapper.unmount();
                return useApiKeysStore().mintCredential({
                    name: KEY.name,
                    permissions: KEY.permissions,
                    expiresAt: KEY.expiresAt
                });
            })
            .then(() => {
                vi.mocked(listApiKeys).mockResolvedValue(
                    page([{ ...KEY, status: 'active', actions: { revoke: true } }]) as never
                );
                return open();
            })
            .then((wrapper) => {
                expect(wrapper.text()).toContain(KEY.name);
            });
    });
});
