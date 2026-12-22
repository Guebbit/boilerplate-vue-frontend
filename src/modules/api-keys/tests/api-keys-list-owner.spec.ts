/**
 * @module
 * The credentials list names the account that created each key, and says "Account erased" for a key
 * whose account is gone (the server sends no `owner` then).
 */
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { flushPromises, mount } from '@vue/test-utils';
import { createPinia, setActivePinia } from 'pinia';
import { createMemoryHistory, createRouter, RouterView } from 'vue-router';
import ApiKeysList from '../views/ApiKeysList.vue';
import { i18n, loadLocale } from '@/i18n';
import vuetify from '@/ui/vuetify';
import { collectModuleRoutes } from '@/kernel/registry';
import { enabledModules } from '@/modules';
import { wireModulesIntoCore } from '../../../../tests/support/unit/wire-modules.ts';

wireModulesIntoCore();

/** A live key, owned or not: the rest of the row is what the list needs to render. */
const keyOf = (id: string, owner?: { id: string; username: string }) => ({
    id,
    name: `key ${id}`,
    publicPrefix: `prefix${id}`,
    status: 'active',
    permissions: ['read:Product'],
    expiresAt: '2027-01-01T00:00:00.000Z',
    createdAt: '2026-12-01T00:00:00.000Z',
    updatedAt: '2026-12-01T00:00:00.000Z',
    actions: { revoke: false },
    ...(owner ? { owner } : {})
});

vi.mock('@api', async (importOriginal) => ({
    ...(await importOriginal<Record<string, unknown>>()),
    listApiKeys: vi.fn(() =>
        Promise.resolve({
            items: [keyOf('1', { id: 'u1', username: 'ada' }), keyOf('2')],
            meta: { totalItems: 2 },
            maxExpiresAt: undefined
        })
    )
}));

/** The real route tree, so the list's links resolve. */
const router = createRouter({
    history: createMemoryHistory(),
    routes: [
        { path: '/:locale', component: RouterView, children: collectModuleRoutes(enabledModules) }
    ]
});

beforeEach(() => {
    setActivePinia(createPinia());
    return loadLocale('en');
});

describe('ApiKeysList owner column', () => {
    it("names each key's owner, and says so when the account was erased", () =>
        router
            .push('/en/api-keys')
            .then(() => {
                const wrapper = mount(ApiKeysList, {
                    global: { plugins: [router, vuetify, i18n] }
                });
                return flushPromises().then(() => wrapper);
            })
            .then((wrapper) => {
                expect(
                    wrapper.findAll('[data-test=api-key-owner]').map((cell) => cell.text())
                ).toEqual(['ada', 'Account erased']);
            }));
});
