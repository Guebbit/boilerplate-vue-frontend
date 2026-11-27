/**
 * @module
 * While the credentials list loads, its table says the loading label of the app (`generic.loading-state`),
 * not the half-filled `generic.loading` ("loading {load}") that every data table passed by mistake.
 * When the read fails instead, the empty table says so rather than "no data".
 */
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { flushPromises, mount } from '@vue/test-utils';
import { createPinia, setActivePinia } from 'pinia';
import { createMemoryHistory, createRouter, RouterView } from 'vue-router';
import { listApiKeys } from '@api';
import ApiKeysList from '../views/ApiKeysList.vue';
import { i18n, loadLocale } from '@/i18n';
import vuetify from '@/ui/vuetify';
import { collectModuleRoutes } from '@/kernel/registry';
import { enabledModules } from '@/modules';
import { wireModulesIntoCore } from '../../../../tests/support/unit/wire-modules.ts';

wireModulesIntoCore();

/** The list call never answers, so the table stays in its loading state. */
vi.mock('@api', async (importOriginal) => ({
    ...(await importOriginal<Record<string, unknown>>()),
    listApiKeys: vi.fn(() => new Promise(() => undefined))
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

describe('ApiKeysList loading text', () => {
    it("is the app's loading label, with no placeholder left unfilled", () => {
        return router
            .push('/en/api-keys')
            .then(() => {
                const wrapper = mount(ApiKeysList, {
                    global: { plugins: [router, vuetify, i18n] }
                });
                return flushPromises().then(() => wrapper);
            })
            .then((wrapper) => {
                expect(wrapper.get('.v-data-table-rows-loading').text()).toBe(
                    i18n.global.t('generic.loading-state')
                );
            });
    });
});

describe('ApiKeysList failed load', () => {
    it('tells the table the load failed, not "no data", when the read fails', () => {
        vi.mocked(listApiKeys).mockRejectedValueOnce(new Error('network down'));

        return router
            .push('/en/api-keys')
            .then(() => {
                const wrapper = mount(ApiKeysList, {
                    global: { plugins: [router, vuetify, i18n] }
                });
                return flushPromises().then(() => wrapper);
            })
            .then((wrapper) => {
                expect(wrapper.get('table').text()).toContain(
                    "Couldn't load this list. Try again."
                );
                expect(wrapper.get('table').text()).not.toContain('No data available');
            });
    });
});
