/**
 * @module
 * `WebhookTarget` on a subscription to every event: the chips and the "Events" tile say it in
 * words, never as `*` and never as a count of one.
 */
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { flushPromises, mount } from '@vue/test-utils';
import { createPinia, setActivePinia } from 'pinia';
import { createMemoryHistory, createRouter, RouterView } from 'vue-router';
import { getWebhookSubscription } from '@api';
import WebhookTarget from '../views/WebhookTarget.vue';
import CardMaterialStat from '@/ui/organisms/CardMaterialStat.vue';
import ItemDetailField from '@/ui/molecules/ItemDetailField.vue';
import { i18n, loadLocale } from '@/i18n';
import vuetify from '@/ui/vuetify';
import { collectModuleRoutes } from '@/kernel/registry';
import { enabledModules } from '@/modules';
import { queryClient } from '@/infrastructure/query-client.ts';
import { wireModulesIntoCore } from '../../../../tests/support/unit/wire-modules.ts';
import type { WebhookSubscription } from '@types';

wireModulesIntoCore();

vi.mock('@api', async (importOriginal) => ({
    ...(await importOriginal<Record<string, unknown>>()),
    getWebhookSubscription: vi.fn()
}));

/** The real route tree, so the page's links resolve. */
const router = createRouter({
    history: createMemoryHistory(),
    routes: [
        { path: '/:locale', component: RouterView, children: collectModuleRoutes(enabledModules) }
    ]
});

/** A subscription stored as `*` beside a name, which still receives everything. */
const SUBSCRIPTION: WebhookSubscription = {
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
};

/** The page on the loaded subscription. */
const openPage = () => {
    const wrapper = mount(WebhookTarget, {
        props: { id: SUBSCRIPTION.id },
        global: { plugins: [router, vuetify, i18n] }
    });
    return flushPromises().then(() => wrapper);
};

beforeEach(() => {
    queryClient.clear();
    setActivePinia(createPinia());
    vi.mocked(getWebhookSubscription).mockResolvedValue(SUBSCRIPTION);
    return loadLocale('en').then(() =>
        router.push(`/en/webhooks/subscriptions/${SUBSCRIPTION.id}`).then(() => router.isReady())
    );
});

describe('WebhookTarget, a subscription to every event', () => {
    it('names all events in words, and nothing else, when it is stored beside a name', () =>
        openPage().then((wrapper) => {
            const field = wrapper
                .findAllComponents(ItemDetailField)
                .find((row) => row.props('label') === 'Events');

            expect(field?.findAll('.v-chip').map((chip) => chip.text())).toEqual([
                'All events, even ones added later'
            ]);
        }));

    it('says all events instead of counting one', () =>
        openPage().then((wrapper) => {
            const tile = wrapper
                .findAllComponents(CardMaterialStat)
                .find((card) => card.props('title') === 'Events');

            expect(tile?.props('value')).toBe('All');
        }));
});
