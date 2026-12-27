/**
 * @module
 * `WebhookTarget`'s rotation when the answer is refused or lost: the secret may have been made, so
 * the ring is read again before the button can be pressed. A second rotation would otherwise drop
 * the secret the receiver still uses. The real store runs, over a mocked API.
 */
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { flushPromises, mount } from '@vue/test-utils';
import { createPinia, setActivePinia } from 'pinia';
import { createMemoryHistory, createRouter, RouterView } from 'vue-router';
import { useNotificationsStore } from '@guebbit/vue-toolkit';
import { createWebhookSubscriptionSecret, getWebhookSubscription } from '@api';
import WebhookTarget from '../views/WebhookTarget.vue';
import { useWebhooksStore } from '../store';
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
    getWebhookSubscription: vi.fn(),
    createWebhookSubscriptionSecret: vi.fn()
}));

/** The real route tree, so the page's links resolve. */
const router = createRouter({
    history: createMemoryHistory(),
    routes: [
        { path: '/:locale', component: RouterView, children: collectModuleRoutes(enabledModules) }
    ]
});

/** The subscription the page shows, with its one secret. */
const SUBSCRIPTION: WebhookSubscription = {
    id: 'sub-1',
    url: 'https://hooks.example.com/in',
    description: 'Orders feed',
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
        deleteSecret: false
    },
    createdAt: '2026-01-01T00:00:00.000Z',
    updatedAt: '2026-01-01T00:00:00.000Z'
};

/** The page on a loaded subscription. */
const openPage = (id = SUBSCRIPTION.id) => {
    const wrapper = mount(WebhookTarget, {
        props: { id },
        global: { plugins: [router, vuetify, i18n] }
    });
    return flushPromises().then(() => wrapper);
};

/** The rotate button of the page. */
const rotate = (wrapper: Awaited<ReturnType<typeof openPage>>) =>
    wrapper.get('[data-test=webhook-rotate-secret]');

beforeEach(() => {
    vi.clearAllMocks();
    queryClient.clear();
    setActivePinia(createPinia());
    vi.mocked(getWebhookSubscription).mockResolvedValue(SUBSCRIPTION);
    return loadLocale('en').then(() =>
        router.push(`/en/webhooks/subscriptions/${SUBSCRIPTION.id}`).then(() => router.isReady())
    );
});

describe('rotating a webhook secret', () => {
    it('sends one rotation for a second press made while the first travels', async () => {
        vi.mocked(createWebhookSubscriptionSecret).mockReturnValue(
            Promise.withResolvers<never>().promise
        );
        const wrapper = await openPage();

        await rotate(wrapper).trigger('click');
        await rotate(wrapper).trigger('click');

        expect(createWebhookSubscriptionSecret).toHaveBeenCalledOnce();
    });

    it('reads the ring again after a lost answer, and holds the button until it has', async () => {
        vi.mocked(createWebhookSubscriptionSecret).mockRejectedValue(new Error('no answer'));
        const wrapper = await openPage();
        const read = Promise.withResolvers<WebhookSubscription>();
        vi.mocked(getWebhookSubscription).mockReturnValue(read.promise);

        await rotate(wrapper).trigger('click');
        await flushPromises();

        expect(getWebhookSubscription).toHaveBeenCalledTimes(2);
        expect(rotate(wrapper).attributes('disabled')).toBeDefined();

        read.resolve({ ...SUBSCRIPTION, secretIds: ['sec-1', 'sec-2'] });
        await flushPromises();

        expect(wrapper.findAll('[data-test=webhook-secret-row]')).toHaveLength(2);
        expect(rotate(wrapper).attributes('disabled')).toBeUndefined();
        expect(wrapper.find('[data-test=webhook-target-rotate-secret-error]').exists()).toBe(true);
    });

    it('keeps the record and the error when that read fails too, and says so once', async () => {
        vi.mocked(createWebhookSubscriptionSecret).mockRejectedValue(new Error('no answer'));
        const wrapper = await openPage();
        vi.mocked(getWebhookSubscription).mockRejectedValue(new Error('still no answer'));

        await rotate(wrapper).trigger('click');
        await flushPromises();

        expect(wrapper.findAll('[data-test=webhook-secret-row]')).toHaveLength(1);
        expect(wrapper.find('[data-test=webhook-target-rotate-secret-error]').exists()).toBe(true);
        expect(rotate(wrapper).attributes('disabled')).toBeUndefined();
        expect(useNotificationsStore().history).toHaveLength(1);
    });

    it('leaves the next subscription selected when a rotation fails after the page was left', async () => {
        const other = { ...SUBSCRIPTION, id: 'sub-2', url: 'https://hooks.example.com/other' };
        vi.mocked(getWebhookSubscription).mockImplementation((id) =>
            Promise.resolve(id === other.id ? other : SUBSCRIPTION)
        );
        const answer = Promise.withResolvers<never>();
        vi.mocked(createWebhookSubscriptionSecret).mockReturnValue(answer.promise);
        const left = await openPage();
        await rotate(left).trigger('click');
        left.unmount();
        // Unmounting the only app resets the router, so the next page is navigated to.
        await router.push(`/en/webhooks/subscriptions/${other.id}`);
        const next = await openPage(other.id);

        answer.reject(new Error('timed out'));
        await flushPromises();

        expect(useWebhooksStore().selectedSubscriptionId).toBe(other.id);
        expect(next.get('h2').text()).toContain(other.url);
    });
});

describe('a subscription that could not be loaded', () => {
    it('says so while retries fail, and shows the subscription once one works', async () => {
        vi.mocked(getWebhookSubscription).mockRejectedValue(new Error('down'));
        const wrapper = await openPage();
        const failed = () => wrapper.find('[data-test=item-load-failed]').exists();
        const retry = async () => {
            await wrapper.get('[data-test=item-retry]').trigger('click');
            await flushPromises();
        };

        await retry();
        expect(failed()).toBe(true);

        vi.mocked(getWebhookSubscription).mockResolvedValue(SUBSCRIPTION);
        await retry();

        expect(failed()).toBe(false);
        expect(wrapper.findAll('[data-test=webhook-secret-row]')).toHaveLength(1);
    });
});
