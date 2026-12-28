/**
 * @module
 * `WebhookTarget`'s "Show" button: it reads one secret again and shows it in a window that closes
 * freely. The real store runs, over a mocked API.
 */
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { flushPromises, mount } from '@vue/test-utils';
import { createPinia, setActivePinia } from 'pinia';
import { createMemoryHistory, createRouter, RouterView } from 'vue-router';
import { useNotificationsStore } from '@guebbit/vue-toolkit';
import { getWebhookSubscription, getWebhookSubscriptionSecret } from '@api';
import WebhookTarget from '../views/WebhookTarget.vue';
import { i18n, loadLocale } from '@/i18n';
import vuetify from '@/ui/vuetify';
import { collectModuleRoutes } from '@/kernel/registry';
import { enabledModules } from '@/modules';
import { queryClient } from '@/infrastructure/query-client.ts';
import { useSessionStore, type SessionViewer } from '@/infrastructure/session.ts';
import { asStub } from '../../../../tests/support/stub';
import { wireModulesIntoCore } from '../../../../tests/support/unit/wire-modules.ts';
import type { WebhookSubscription } from '@types';

wireModulesIntoCore();

vi.mock('@api', async (importOriginal) => ({
    ...(await importOriginal<Record<string, unknown>>()),
    getWebhookSubscription: vi.fn(),
    getWebhookSubscriptionSecret: vi.fn()
}));

/** The real route tree, so the page's links resolve. */
const router = createRouter({
    history: createMemoryHistory(),
    routes: [
        { path: '/:locale', component: RouterView, children: collectModuleRoutes(enabledModules) }
    ]
});

/** The subscription the page shows, with two secrets. */
const SUBSCRIPTION: WebhookSubscription = {
    id: 'sub-1',
    url: 'https://hooks.example.com/in',
    eventTypes: ['note.published'],
    enabled: true,
    consecutiveFailures: 0,
    secretIds: ['sec-1', 'sec-2'],
    retiringSecrets: [],
    actions: {
        update: true,
        delete: true,
        enable: false,
        disable: true,
        createSecret: true,
        deleteSecret: true,
        readSecret: true
    },
    createdAt: '2026-01-01T00:00:00.000Z',
    updatedAt: '2026-01-01T00:00:00.000Z'
};

/** The page on a loaded subscription; `VDialog` is a pass-through, so the window is in the tree. */
const openPage = (attachTo?: HTMLElement) => {
    const wrapper = mount(WebhookTarget, {
        props: { id: SUBSCRIPTION.id },
        attachTo,
        global: {
            plugins: [router, vuetify, i18n],
            stubs: {
                VDialog: {
                    props: ['modelValue'],
                    template: '<div v-if="modelValue" v-bind="$attrs"><slot /></div>'
                }
            }
        }
    });
    return flushPromises().then(() => wrapper);
};

/** The page. */
type Page = Awaited<ReturnType<typeof openPage>>;

/** The "Show" button of the row at `index`. */
const showButton = (wrapper: Page, index = 0) =>
    wrapper.findAll('[data-test=webhook-secret-show]')[index];

/** The window, when it is open. */
const window_ = (wrapper: Page) => wrapper.find('[data-test=secret-reveal]');

beforeEach(() => {
    vi.clearAllMocks();
    queryClient.clear();
    setActivePinia(createPinia());
    vi.mocked(getWebhookSubscription).mockResolvedValue(SUBSCRIPTION);
    vi.mocked(getWebhookSubscriptionSecret).mockResolvedValue({
        id: 'sec-2',
        secret: 'whsec_shown'
    });
    return loadLocale('en').then(() =>
        router.push(`/en/webhooks/subscriptions/${SUBSCRIPTION.id}`).then(() => router.isReady())
    );
});

describe('showing a webhook secret again', () => {
    it('shows the secret of the row pressed, and forgets it once closed', async () => {
        const wrapper = await openPage();

        await showButton(wrapper, 1).trigger('click');
        await flushPromises();

        expect(getWebhookSubscriptionSecret).toHaveBeenCalledWith('sub-1', 'sec-2');
        expect(wrapper.get('[data-test=secret-reveal-value]').text()).toBe('whsec_shown');
        expect(wrapper.find('[data-test=secret-reveal-confirm-saved]').exists()).toBe(false);

        await wrapper.get('[data-test=secret-reveal-continue]').trigger('click');

        expect(window_(wrapper).exists()).toBe(false);
        expect(wrapper.text()).not.toContain('whsec_shown');
    });

    it('keeps the pressed button focusable while its reading travels, and holds the others', async () => {
        vi.mocked(getWebhookSubscriptionSecret).mockReturnValue(
            Promise.withResolvers<never>().promise
        );
        const wrapper = await openPage();

        await showButton(wrapper).trigger('click');

        expect(showButton(wrapper).classes()).toContain('v-btn--loading');
        expect(showButton(wrapper).attributes('disabled')).toBeUndefined();
        expect(showButton(wrapper, 1).attributes('disabled')).toBeDefined();
    });

    it('gives the focus back to the button pressed', async () => {
        const host = document.createElement('div');
        document.body.append(host);
        const wrapper = await openPage(host);
        const button = showButton(wrapper).element as HTMLButtonElement;
        button.focus();

        await showButton(wrapper).trigger('click');
        await flushPromises();
        expect(window_(wrapper).exists()).toBe(true);
        await wrapper.get('[data-test=secret-reveal-continue]').trigger('click');
        await flushPromises();

        expect(document.activeElement).toBe(button);
        wrapper.unmount();
        host.remove();
    });

    it('names the secret’s id in the button and in the window', async () => {
        const wrapper = await openPage();
        vi.mocked(getWebhookSubscriptionSecret).mockResolvedValue({
            id: 'sec-1',
            secret: 'whsec_shown'
        });
        const translate = i18n.global.t;

        expect(showButton(wrapper).attributes('aria-label')).toBe(
            translate('webhook-target-page.button-show-secret-named', { id: 'sec-1' })
        );
        await showButton(wrapper).trigger('click');
        await flushPromises();

        expect(window_(wrapper).text()).toContain(
            translate('webhook-secret-modal.intro-again', { id: 'sec-1' })
        );
        expect(window_(wrapper).text()).toContain(translate('webhook-secret-modal.title-again'));
    });

    it('has no button when the server says the caller may not read', async () => {
        // The control first: without it "no button" would hold for a page that never had one.
        const allowed = await openPage();
        expect(allowed.findAll('[data-test=webhook-secret-show]')).toHaveLength(2);
        allowed.unmount();
        queryClient.clear();
        vi.mocked(getWebhookSubscription).mockResolvedValue({
            ...SUBSCRIPTION,
            actions: { ...SUBSCRIPTION.actions, readSecret: false }
        });
        await router.push(`/en/webhooks/subscriptions/${SUBSCRIPTION.id}`);
        const wrapper = await openPage();

        expect(wrapper.findAll('[data-test=webhook-secret-row]')).toHaveLength(2);
        expect(wrapper.find('[data-test=webhook-secret-show]').exists()).toBe(false);
    });

    it('says so when the reading is refused, and opens no window', async () => {
        vi.mocked(getWebhookSubscriptionSecret).mockRejectedValue(new Error('refused'));
        const wrapper = await openPage();

        await showButton(wrapper).trigger('click');
        await flushPromises();

        expect(wrapper.find('[data-test=webhook-target-show-secret-error]').text()).not.toBe('');
        expect(window_(wrapper).exists()).toBe(false);
    });

    it('says nothing for a refusal that lands after the page was left', async () => {
        // Somebody signed in: a failure that lands late is otherwise told to them.
        useSessionStore().setViewer(asStub<SessionViewer>({ id: 'a', email: 'a@x.y' }));
        const held = Promise.withResolvers<never>();
        vi.mocked(getWebhookSubscriptionSecret).mockReturnValue(held.promise);
        const wrapper = await openPage();
        await showButton(wrapper).trigger('click');
        wrapper.unmount();

        held.reject(new Error('refused'));
        await flushPromises();

        expect(useNotificationsStore().history).toEqual([]);
    });

    it('sends one reading for two presses', async () => {
        vi.mocked(getWebhookSubscriptionSecret).mockReturnValue(
            Promise.withResolvers<never>().promise
        );
        const wrapper = await openPage();

        await showButton(wrapper).trigger('click');
        await showButton(wrapper).trigger('click');

        expect(getWebhookSubscriptionSecret).toHaveBeenCalledOnce();
    });
});
