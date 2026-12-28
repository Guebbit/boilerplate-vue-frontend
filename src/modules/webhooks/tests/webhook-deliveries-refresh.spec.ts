/**
 * @module
 * The delivery log's Refresh reads the same page again past the cache. The store serves a list
 * from cache for an hour, so a plain second `search()` would never reach the API: only the forced
 * read shows a delivery that arrived after the first one.
 *
 * `listWebhookDeliveries` is the one mocked client call, so the real store, search and page run
 * together and the requests that go out are what is asserted.
 */
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { flushPromises, mount } from '@vue/test-utils';
import { listWebhookDeliveries, listWebhookSubscriptions } from '@api';
import { createPinia, setActivePinia } from 'pinia';
import { createMemoryHistory, createRouter, RouterView } from 'vue-router';
import WebhookDeliveries from '../views/WebhookDeliveries.vue';
import { i18n, loadLocale } from '@/i18n';
import vuetify from '@/ui/vuetify';
import { collectModuleRoutes } from '@/kernel/registry';
import { enabledModules } from '@/modules';
import { wireModulesIntoCore } from '../../../../tests/support/unit/wire-modules.ts';
import { contractBody } from '../../../../tests/support/unit/orval-fixture-schema.ts';
import * as schemas from '@api/schemas';
import { queryClient } from '@/infrastructure/query-client.ts';
import WebhookDeliveriesFilters from '../components/WebhookDeliveriesFilters.vue';
import { emitOn } from '../../../../tests/support/unit/mounted-vm.ts';

wireModulesIntoCore();

vi.mock('@api', async (importOriginal) => ({
    ...(await importOriginal<typeof import('@api')>()),
    listWebhookDeliveries: vi.fn(),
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

/**
 * An empty first page, the body either list call answers.
 */
const EMPTY_PAGE = {
    items: [],
    meta: { page: 1, pageSize: 10, totalItems: 0, totalPages: 1 }
};

beforeEach(() => {
    setActivePinia(createPinia());
    vi.clearAllMocks();
    vi.mocked(listWebhookSubscriptions).mockResolvedValue(
        contractBody<Awaited<ReturnType<typeof listWebhookSubscriptions>>>(
            schemas.ListWebhookSubscriptionsResponse,
            EMPTY_PAGE
        )
    );
    vi.mocked(listWebhookDeliveries).mockResolvedValue(
        contractBody<Awaited<ReturnType<typeof listWebhookDeliveries>>>(
            schemas.ListWebhookDeliveriesResponse,
            EMPTY_PAGE
        )
    );
    return loadLocale('en').then(() =>
        router.push('/en/webhooks/deliveries?status=pending').then(() => router.isReady())
    );
});

describe('WebhookDeliveries — Refresh', () => {
    it('reads the same filters and page again, past the cache', async () => {
        const wrapper = mount(WebhookDeliveries, { global: { plugins: [router, vuetify, i18n] } });
        await flushPromises();
        expect(listWebhookDeliveries).toHaveBeenCalledTimes(1);

        await wrapper.get('[data-test=webhook-deliveries-refresh]').trigger('click');
        await flushPromises();

        expect(listWebhookDeliveries).toHaveBeenCalledTimes(2);
        expect(listWebhookDeliveries).toHaveBeenLastCalledWith(
            expect.objectContaining({ status: 'pending', page: 1 })
        );
    });
});

describe('WebhookDeliveries — the rows of the last search under a new one that fails', () => {
    it('are not shown: the table says the load failed, with no count', async () => {
        queryClient.clear();
        vi.mocked(listWebhookDeliveries).mockResolvedValue(
            contractBody<Awaited<ReturnType<typeof listWebhookDeliveries>>>(
                schemas.ListWebhookDeliveriesResponse,
                {
                    items: [
                        {
                            id: 'del1',
                            subscriptionId: 'sub1',
                            eventId: 'evt1',
                            eventType: 'note.published',
                            attempt: 2,
                            status: 'pending',
                            actions: { replay: true },
                            createdAt: '2026-01-01T00:00:00.000Z',
                            updatedAt: '2026-01-01T00:00:00.000Z'
                        }
                    ],
                    meta: { page: 1, pageSize: 10, totalItems: 1, totalPages: 1 }
                }
            )
        );
        const wrapper = mount(WebhookDeliveries, { global: { plugins: [router, vuetify, i18n] } });
        await flushPromises();
        expect(wrapper.findAll('[data-test=webhook-delivery-row]')).toHaveLength(1);

        vi.mocked(listWebhookDeliveries).mockRejectedValue(new Error('network down'));
        emitOn(wrapper.findComponent(WebhookDeliveriesFilters), 'search', {
            status: 'failed',
            page: 1
        });
        await flushPromises();

        expect(wrapper.findAll('[data-test=webhook-delivery-row]')).toHaveLength(0);
        expect(wrapper.get('table').text()).toContain("Couldn't load this list. Try again.");
        expect(wrapper.text()).not.toContain('Showing');
    });
});
