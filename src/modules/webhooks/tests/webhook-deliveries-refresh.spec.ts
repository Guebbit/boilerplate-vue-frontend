/**
 * @module
 * The delivery log's reads. Its rows change by themselves (retries), so every search asks the
 * server: an unchanged Search, a page already seen and a reopened log. Refresh reads the same
 * filters and page again.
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

/** Mounts the log and waits for its first read. */
const openLog = async () => {
    const wrapper = mount(WebhookDeliveries, { global: { plugins: [router, vuetify, i18n] } });
    await flushPromises();
    return wrapper;
};

describe('WebhookDeliveries — asking the server every time', () => {
    beforeEach(() => {
        queryClient.clear();
    });

    it('asks again for a Search that changed nothing', async () => {
        const wrapper = await openLog();
        const before = vi.mocked(listWebhookDeliveries).mock.calls.length;

        await wrapper.get('form').trigger('submit');
        await flushPromises();

        expect(listWebhookDeliveries).toHaveBeenCalledTimes(before + 1);
    });

    it('asks again for a page already seen', async () => {
        vi.mocked(listWebhookDeliveries).mockResolvedValue(
            contractBody<Awaited<ReturnType<typeof listWebhookDeliveries>>>(
                schemas.ListWebhookDeliveriesResponse,
                { items: [], meta: { page: 1, pageSize: 10, totalItems: 20, totalPages: 2 } }
            )
        );
        const wrapper = await openLog();
        const search = (page: number) => {
            emitOn(wrapper.findComponent(WebhookDeliveriesFilters), 'search', {
                status: 'pending',
                page
            });
            return flushPromises();
        };
        await search(2);
        await search(1);
        const before = vi.mocked(listWebhookDeliveries).mock.calls.length;

        await search(2);

        expect(listWebhookDeliveries).toHaveBeenCalledTimes(before + 1);
        expect(listWebhookDeliveries).toHaveBeenLastCalledWith(
            expect.objectContaining({ page: 2 })
        );
    });

    it('asks again when the log is opened again', async () => {
        const first = await openLog();
        first.unmount();
        const before = vi.mocked(listWebhookDeliveries).mock.calls.length;

        await openLog();

        expect(listWebhookDeliveries).toHaveBeenCalledTimes(before + 1);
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
