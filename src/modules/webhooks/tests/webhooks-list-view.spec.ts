/**
 * @module
 * The webhook subscriptions list's failed load: with the read failing, the empty table says the
 * load failed rather than "no data".
 *
 * `listWebhookSubscriptions` is the one mocked client call, so the real store, search and page run
 * together.
 */
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { flushPromises, mount } from '@vue/test-utils';
import { listWebhookSubscriptions } from '@api';
import { createPinia, setActivePinia } from 'pinia';
import { createMemoryHistory, createRouter, RouterView } from 'vue-router';
import WebhooksList from '../views/WebhooksList.vue';
import { i18n, loadLocale } from '@/i18n';
import vuetify from '@/ui/vuetify';
import { collectModuleRoutes } from '@/kernel/registry';
import { enabledModules } from '@/modules';
import { wireModulesIntoCore } from '../../../../tests/support/unit/wire-modules.ts';

wireModulesIntoCore();

vi.mock('@api', async (importOriginal) => ({
    ...(await importOriginal<typeof import('@api')>()),
    listWebhookSubscriptions: vi.fn()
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

beforeEach(() => {
    setActivePinia(createPinia());
    vi.clearAllMocks();
    return loadLocale('en').then(() =>
        router.push('/en/webhooks/subscriptions').then(() => router.isReady())
    );
});

describe('WebhooksList — a failed load', () => {
    it('tells the table the load failed, not "no data", when the search fails', async () => {
        vi.mocked(listWebhookSubscriptions).mockRejectedValue(new Error('network down'));

        const wrapper = mount(WebhooksList, { global: { plugins: [router, vuetify, i18n] } });
        await flushPromises();

        expect(wrapper.get('table').text()).toContain("Couldn't load this list. Try again.");
        expect(wrapper.get('table').text()).not.toContain('No data available');
    });
});
