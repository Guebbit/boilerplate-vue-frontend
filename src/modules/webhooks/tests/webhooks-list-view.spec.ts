/**
 * @module
 * The webhook subscriptions list sorts on the server (a header click writes `filters.sort`, the
 * URL is the first read), and its failed load: with the read failing, the empty table says the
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
import { contractBody } from '../../../../tests/support/unit/orval-fixture-schema.ts';
import * as schemas from '@api/schemas';
import { queryClient } from '@/infrastructure/query-client.ts';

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

/**
 * An empty first page, in the shape the list call answers.
 *
 * @returns The mocked response.
 */
const emptyPage = () =>
    contractBody<Awaited<ReturnType<typeof listWebhookSubscriptions>>>(
        schemas.ListWebhookSubscriptionsResponse,
        { items: [], meta: { page: 1, pageSize: 10, totalItems: 0, totalPages: 1 } }
    );

beforeEach(() => {
    setActivePinia(createPinia());
    vi.clearAllMocks();
    return loadLocale('en').then(() =>
        router.push('/en/webhooks/subscriptions').then(() => router.isReady())
    );
});

describe('WebhooksList — sorting on the server', () => {
    it('reads the sort its link names as the first request', async () => {
        vi.mocked(listWebhookSubscriptions).mockResolvedValue(emptyPage());
        await router.push('/en/webhooks/subscriptions?sort=-url');

        mount(WebhooksList, { global: { plugins: [router, vuetify, i18n] } });
        await flushPromises();

        expect(listWebhookSubscriptions).toHaveBeenCalledWith(
            expect.objectContaining({ sort: ['-url'] })
        );
    });

    it('sends a header click as the sort from page 1, and keeps it in the URL', async () => {
        vi.mocked(listWebhookSubscriptions).mockResolvedValue(emptyPage());
        await router.push('/en/webhooks/subscriptions?page=2');
        const wrapper = mount(WebhooksList, { global: { plugins: [router, vuetify, i18n] } });
        await flushPromises();

        await wrapper
            .findAll('th')
            .find((cell) => cell.text().includes('URL'))
            ?.trigger('click');
        await flushPromises();

        expect(listWebhookSubscriptions).toHaveBeenLastCalledWith(
            expect.objectContaining({ sort: ['url'], page: 1 })
        );
        await vi.waitFor(() => expect(router.currentRoute.value.query.sort).toBe('url'));
    });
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

describe('WebhooksList — the count', () => {
    it('says how many results there are', async () => {
        vi.mocked(listWebhookSubscriptions).mockResolvedValue(
            contractBody<Awaited<ReturnType<typeof listWebhookSubscriptions>>>(
                schemas.ListWebhookSubscriptionsResponse,
                { items: [], meta: { page: 1, pageSize: 10, totalItems: 3, totalPages: 1 } }
            )
        );

        const wrapper = mount(WebhooksList, { global: { plugins: [router, vuetify, i18n] } });
        await flushPromises();

        expect(wrapper.text()).toContain(i18n.global.t('generic.results-count', 3));
    });
});

describe('WebhooksList — the rows of the last search under a new one that fails', () => {
    it('are not shown: the table says the load failed', async () => {
        queryClient.clear();
        vi.mocked(listWebhookSubscriptions).mockResolvedValue(
            contractBody<Awaited<ReturnType<typeof listWebhookSubscriptions>>>(
                schemas.ListWebhookSubscriptionsResponse,
                {
                    items: [
                        {
                            id: 'sub-1',
                            url: 'https://hooks.example.com/in',
                            eventTypes: ['note.published'],
                            enabled: true,
                            consecutiveFailures: 0,
                            secretIds: ['sec-1'],
                            retiringSecrets: [],
                            actions: {
                                update: true,
                                delete: true,
                                enable: false,
                                disable: true,
                                createSecret: true,
                                deleteSecret: false,
                                readSecret: false
                            },
                            createdAt: '2026-01-01T00:00:00.000Z',
                            updatedAt: '2026-01-01T00:00:00.000Z'
                        }
                    ],
                    meta: { page: 1, pageSize: 10, totalItems: 1, totalPages: 1 }
                }
            )
        );
        const wrapper = mount(WebhooksList, { global: { plugins: [router, vuetify, i18n] } });
        await flushPromises();
        expect(wrapper.get('table').text()).toContain('hooks.example.com');

        vi.mocked(listWebhookSubscriptions).mockRejectedValue(new Error('network down'));
        await wrapper.get('th.v-data-table__th--sortable').trigger('click');
        await flushPromises();

        expect(wrapper.get('table').text()).not.toContain('hooks.example.com');
        expect(wrapper.get('table').text()).toContain("Couldn't load this list. Try again.");
    });
});

describe('WebhooksList — a subscription to every event', () => {
    it('names all events in words, and nothing else, when it is stored beside a name', async () => {
        queryClient.clear();
        vi.mocked(listWebhookSubscriptions).mockResolvedValue(
            contractBody<Awaited<ReturnType<typeof listWebhookSubscriptions>>>(
                schemas.ListWebhookSubscriptionsResponse,
                {
                    items: [
                        {
                            id: 'sub-1',
                            url: 'https://hooks.example.com/in',
                            eventTypes: ['*', 'note.published'],
                            enabled: true,
                            consecutiveFailures: 0,
                            secretIds: ['sec-1'],
                            retiringSecrets: [],
                            actions: {
                                update: true,
                                delete: true,
                                enable: false,
                                disable: true,
                                createSecret: true,
                                deleteSecret: false,
                                readSecret: false
                            },
                            createdAt: '2026-01-01T00:00:00.000Z',
                            updatedAt: '2026-01-01T00:00:00.000Z'
                        }
                    ],
                    meta: { page: 1, pageSize: 10, totalItems: 1, totalPages: 1 }
                }
            )
        );

        const wrapper = mount(WebhooksList, { global: { plugins: [router, vuetify, i18n] } });
        await flushPromises();

        const table = wrapper.get('table').text();
        expect(table).toContain('All events, even ones added later');
        expect(table).not.toContain('note.published');
        expect(table).not.toContain('*');
    });
});
