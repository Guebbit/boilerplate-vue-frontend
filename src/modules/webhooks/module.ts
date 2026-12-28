/**
 * @module
 * Module manifest: wires the webhooks routes, nav entries, response schemas and locale loaders
 * into the app's module registry.
 */
import { Webhook, History } from 'lucide-vue-next';
import { dictionary } from '@/kernel/registry';
import type { AppModule } from '@/kernel/registry';
import routes from './routes';
import { useAutoDisabledBadge } from './composables/use-auto-disabled-badge';

/**
 * Webhook subscription management: who gets notified of what, the signing secret ring, and the
 * delivery log behind it.
 *
 * Depends on nothing. The subscriptions and deliveries it manages are produced by whichever backend modules publish
 * public events (orders, payments, returns, delivery) on the backend's own domain-event bus — this module never imports either of theirs.
 *
 * Two nav entries, not one: subscriptions (creating/rotating/removing) and the delivery log
 * (reading/replaying) are different jobs an operator reaches for at different times, same split
 * the `tasks` module uses for its public form vs. its admin tasks page.
 *
 * Context map: `docs/modules/webhooks.md` § "Its neighbourhood".
 *
 * Subdomain: `generic`.
 */
export default {
    name: 'webhooks',
    // Development only: Vite folds `import.meta.env.DEV` to false in a build, so no text reaches production.
    devBlocks: import.meta.env.DEV
        ? [
              {
                  title: 'Tell other systems',
                  docs: 'docs/modules/webhooks.md',
                  lines: [
                      { text: 'Subscriptions, on or off, sorted', route: 'WebhooksList' },
                      {
                          text: 'Create one; its secret can be read again, rotated, dropped',
                          route: 'WebhookCreate'
                      },
                      {
                          text: 'Every delivery, its event id, replay, and it opens the record its event is about',
                          route: 'WebhookDeliveries'
                      },
                      {
                          text: 'Signed, retried for hours; switched off after five deliveries in a row gave up, the first at least three days ago',
                          serverOnly: true
                      },
                      { text: 'Addresses inside the network are refused', serverOnly: true }
                  ]
              }
          ]
        : undefined,
    loadingKeys: ['webhooks'],
    routes,
    // The page of a webhook subscription, for the audit log.
    auditTargets: { webhook_subscription: 'WebhookTarget' },
    navigation: [
        {
            name: 'WebhooksList',
            label: 'navigation.label-webhooks',
            plural: 2,
            order: 48,
            section: 'admin',
            icon: Webhook,
            // Subscriptions the failure guard switched off: the list's own total; see the composable.
            badge: () => useAutoDisabledBadge()
        },
        {
            name: 'WebhookDeliveries',
            label: 'navigation.label-webhook-deliveries',
            plural: 1,
            order: 49,
            section: 'admin',
            icon: History
        }
    ],
    responseSchemas: () => import('./response-schemas').then((m) => m.webhooksResponseSchemas),
    locales: {
        en: () => import('./locales/en.json').then(dictionary),
        it: () => import('./locales/it.json').then(dictionary)
    }
} satisfies AppModule;
