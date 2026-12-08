/**
 * @module
 * Notifications module manifest. Declares no routes and no menu entry: the module is a bell that
 * the shell's app bar hosts through the `app-bar` slot, plus the response schemas and locale
 * loaders for the app registry — see `AppModule`.
 */
import { defineAsyncComponent } from 'vue';
import { dictionary } from '@/kernel/registry';
import type { AppModule } from '@/kernel/registry';
import { coreNotices } from './notices';

/**
 * The signed-in visitor's inbox: messages the server keeps until the owner deletes them, filled
 * into the toolkit's message store, pushed live over SSE, and shown in a bell in the app bar.
 *
 * Depends on no sibling. The server writes a notification when a product vanishes from a cart or
 * a wishlist, or when a guest-cart merge refuses a line, and this module only reads and renders
 * what arrives, so no producer module is imported here and none imports this one.
 *
 * A courtesy surface. Deleting it costs the reader a message, never a capability.
 *
 * Context map: `docs/modules/notifications.md` § "Its neighbourhood".
 *
 * Subdomain: `supporting`.
 */
export default {
    name: 'notifications',
    // Development only: Vite folds `import.meta.env.DEV` to false in a build, so no text reaches production.
    devBlocks: import.meta.env.DEV
        ? [
              {
                  title: 'Inbox',
                  docs: 'docs/modules/notifications.md',
                  lines: [
                      { text: 'The bell in the app bar, and its panel' },
                      { text: 'Kept current by a live stream' },
                      { text: 'Every other module words and links its own notification codes' }
                  ]
              }
          ]
        : undefined,
    routes: [],
    notices: coreNotices,
    responseSchemas: () => import('./response-schemas').then((m) => m.notificationsResponseSchemas),
    locales: {
        en: () => import('./locales/en.json').then(dictionary),
        it: () => import('./locales/it.json').then(dictionary)
    },
    // The bell: lazy, so the panel and its store do not join the eager entry chunk.
    slots: {
        'app-bar': [defineAsyncComponent(() => import('./components/NotificationsBell.vue'))]
    }
} satisfies AppModule;
