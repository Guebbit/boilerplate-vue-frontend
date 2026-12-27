/**
 * @module
 * Mounts the real subscription-create page against a real, memory-history router: what the form
 * refuses before anything is sent, the exact payload it sends, the one-time secret shown before
 * the visitor leaves, and where `Done` takes them. The store's calls are spied at the store — the
 * HTTP layer under them has its own suite.
 */
import { describe, expect, it, beforeEach, vi } from 'vitest';
import { flushPromises, mount } from '@vue/test-utils';
import { createPinia, setActivePinia } from 'pinia';
import { createRouter, createMemoryHistory, RouterView } from 'vue-router';
import WebhookCreate from '../views/WebhookCreate.vue';
import { useWebhooksStore } from '../store';
import { i18n, loadLocale } from '@/i18n';
import vuetify from '@/ui/vuetify';
import { collectModuleRoutes } from '@/kernel/registry';
import { enabledModules } from '@/modules';
import { wireModulesIntoCore } from '../../../../tests/support/unit/wire-modules.ts';
import type { WebhookSubscriptionCreated } from '@types';
import * as schemas from '@api/schemas';
import { contractRequest } from '../../../../tests/support/unit/orval-fixture-schema.ts';
import { aProblem } from '../../../../tests/support/unit/fixtures.ts';
import { useNotificationsStore } from '@guebbit/vue-toolkit';
import { useSessionStore } from '@/infrastructure/session.ts';
import { signInForTest } from '../../../../tests/support/unit/fake-session.ts';

wireModulesIntoCore();

/**
 * The real app router, scoped to the modules this suite enables — `Done` navigates for real.
 */
const router = createRouter({
    history: createMemoryHistory(),
    routes: [
        { path: '/:locale', component: RouterView, children: collectModuleRoutes(enabledModules) }
    ]
});

/**
 * Stands in for Vuetify's multi-select: choosing through its teleported menu is Vuetify's own
 * behaviour, not this page's. A change emits the one event type this suite picks.
 */
const V_SELECT_STUB = {
    props: ['modelValue'],
    emits: ['update:modelValue'],
    template: "<select multiple @change=\"$emit('update:modelValue', ['note.published'])\" />"
};

/**
 * What the API answers a create with: the subscription, plus its secret, exactly once. Typed
 * against the generated contract, so a field it adds or requires fails compilation here.
 */
const CREATED: WebhookSubscriptionCreated = {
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
    updatedAt: '2026-01-01T00:00:00.000Z',
    secret: 'whsec_shown_once'
};

/**
 * Mounts the page with its store calls spied BEFORE mount — the view destructures them at setup.
 *
 * @returns The wrapper and the create spy each case configures.
 */
const mountPage = () => {
    const store = useWebhooksStore();
    vi.spyOn(store, 'fetchEventCatalog').mockResolvedValue(undefined);
    const create = vi.spyOn(store, 'createSubscription');

    const wrapper = mount(WebhookCreate, {
        attachTo: document.body,
        global: {
            plugins: [router, vuetify, i18n],
            stubs: { VSelect: V_SELECT_STUB }
        }
    });
    return { wrapper, create };
};

/**
 * Fills every field with a valid value and submits.
 *
 * @param wrapper - The mounted page.
 * @param url - What goes in the URL field.
 */
const fillAndSubmit = (wrapper: ReturnType<typeof mountPage>['wrapper'], url: string) =>
    wrapper
        .get('[data-test=webhook-url] input')
        .setValue(url)
        .then(() => wrapper.get('[data-test=webhook-description] input').setValue('Orders feed'))
        .then(() => wrapper.get('select').trigger('change'))
        .then(() => wrapper.get('form').trigger('submit'))
        .then(flushPromises);

beforeEach(() => {
    setActivePinia(createPinia());
    document.body.replaceChildren();
    return loadLocale('en').then(() =>
        router.push('/en/webhooks/subscriptions/create').then(() => router.isReady())
    );
});

describe('WebhookCreate', () => {
    it('says the webhook was made and its secret lost, when the page was left first', () => {
        signInForTest();
        useSessionStore().viewer = { id: 'u1', email: 'u1@example.com', role: 'admin' };
        const { wrapper, create } = mountPage();
        const answer = Promise.withResolvers<WebhookSubscriptionCreated>();
        create.mockReturnValue(answer.promise);

        return fillAndSubmit(wrapper, 'https://hooks.example.com/in')
            .then(() => {
                wrapper.unmount();
                answer.resolve(CREATED);
                return flushPromises();
            })
            .then(() => {
                expect(useNotificationsStore().history.map(({ message }) => message)).toEqual([
                    'The webhook https://hooks.example.com/in was created but its secret was not shown. Open it and make a new secret.'
                ]);
            });
    });

    it('refuses a URL that is not one, and sends nothing', () => {
        const { wrapper, create } = mountPage();

        return fillAndSubmit(wrapper, 'not a url').then(() => {
            expect(create).not.toHaveBeenCalled();
            expect(wrapper.find('[data-test=webhook-url] .v-messages').text()).not.toBe('');
        });
    });

    it('sends exactly what was typed, then reveals the secret before leaving the page', () => {
        const { wrapper, create } = mountPage();
        create.mockResolvedValue(CREATED);

        return fillAndSubmit(wrapper, 'https://hooks.example.com/in').then(() => {
            expect(create).toHaveBeenCalledWith({
                url: 'https://hooks.example.com/in',
                description: 'Orders feed',
                eventTypes: ['note.published']
            });
            // Still here: the secret is shown once, and only `Done` moves on.
            expect(router.currentRoute.value.fullPath).toBe('/en/webhooks/subscriptions/create');
            expect(
                document.body.querySelector('[data-test=secret-reveal-value]')?.textContent?.trim()
            ).toBe('whsec_shown_once');
        });
    });

    it('omits the description when it was typed and then cleared', () => {
        const { wrapper, create } = mountPage();
        create.mockResolvedValue(CREATED);

        return wrapper
            .get('[data-test=webhook-url] input')
            .setValue('https://hooks.example.com/in')
            .then(() => wrapper.get('[data-test=webhook-description] input').setValue('typo'))
            .then(() => wrapper.get('[data-test=webhook-description] input').setValue(''))
            .then(() => wrapper.get('select').trigger('change'))
            .then(() => wrapper.get('form').trigger('submit'))
            .then(flushPromises)
            .then(() => {
                /**
                 * `CreateWebhookSubscriptionBody.description` is not nullable: `''` and `null`
                 * are both refused, so the key must be absent.
                 */
                const body = create.mock.calls[0]?.[0];
                expect(contractRequest(schemas.CreateWebhookSubscriptionBody, body)).toBeDefined();
                expect(JSON.stringify(body)).not.toContain('description');
            });
    });

    it('opens the new subscription once the secret is acknowledged', () => {
        const { wrapper, create } = mountPage();
        create.mockResolvedValue(CREATED);

        return fillAndSubmit(wrapper, 'https://hooks.example.com/in')
            .then(() => {
                /**
                 * The modal is teleported to <body>: `Done` stays disabled until the visitor
                 * confirms having saved the secret — the whole point of showing it once.
                 */
                const confirm = document.body.querySelector<HTMLInputElement>(
                    '[data-test=secret-reveal-confirm-saved] input'
                );
                confirm?.click();
                return flushPromises();
            })
            .then(() => {
                document.body
                    .querySelector<HTMLButtonElement>('[data-test=secret-reveal-continue]')
                    ?.click();
                return vi.waitFor(() => {
                    if (!router.currentRoute.value.fullPath.endsWith('/sub-1'))
                        throw new Error('still on the create page');
                });
            })
            .then(() => {
                expect(router.currentRoute.value.fullPath).toBe('/en/webhooks/subscriptions/sub-1');
            });
    });

    it('creates once for a second press made while the first create travels', () => {
        const { wrapper, create } = mountPage();
        create.mockReturnValue(Promise.withResolvers<undefined>().promise);
        const press = () => wrapper.get('button[type=submit]').trigger('click').then(flushPromises);

        return wrapper
            .get('[data-test=webhook-url] input')
            .setValue('https://hooks.example.com/in')
            .then(() => wrapper.get('select').trigger('change'))
            .then(press)
            .then(press)
            .then(() => {
                expect(create).toHaveBeenCalledOnce();
            });
    });

    it('blocks the form in place when the API refuses the create', () => {
        const { wrapper, create } = mountPage();
        create.mockRejectedValue(aProblem(500, [{ code: 'INTERNAL', message: 'Server error' }]));

        return fillAndSubmit(wrapper, 'https://hooks.example.com/in').then(() => {
            expect(wrapper.find('[data-test=webhook-create-error]').exists()).toBe(true);
            expect(router.currentRoute.value.fullPath).toBe('/en/webhooks/subscriptions/create');
        });
    });
});
