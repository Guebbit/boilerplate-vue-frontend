/**
 * @module
 * Module manifest for `addresses`. A plain object satisfying `AppModule`, spliced into the kernel
 * registry by name.
 */
import { defineAsyncComponent } from 'vue';
import { dictionary } from '@/kernel/registry';
import type { AppModule } from '@/kernel/registry';

/**
 * The visitor's address book: the profile panel that edits it, the dialog both screens share, and
 * the picker the checkout mounts.
 *
 * No route and no navigation entry of its own: the panel rides the profile page through the
 * `profile-sections` slot (`account` owns the page and never imports this module), and the cart
 * imports the picker from the barrel. Without this module the profile page simply has no address
 * section.
 *
 * Context map: `docs/modules/addresses.md`.
 *
 * Subdomain: `supporting`.
 */
export default {
    name: 'addresses',
    // Development only: Vite folds `import.meta.env.DEV` to false in a build, so no text reaches production.
    devBlocks: import.meta.env.DEV
        ? [
              {
                  title: 'Address book',
                  docs: 'docs/modules/addresses.md',
                  lines: [
                      {
                          text: 'Saved addresses, edited on the profile page',
                          route: 'Profile',
                          routeOf: 'account'
                      },
                      {
                          text: 'The picker the checkout uses to choose where an order goes',
                          route: 'Cart',
                          routeOf: 'cart'
                      }
                  ]
              }
          ]
        : undefined,
    loadingKeys: ['addresses'],
    routes: [],
    responseSchemas: () => import('./response-schemas').then((m) => m.addressesResponseSchemas),
    locales: {
        en: () => import('./locales/en.json').then(dictionary),
        it: () => import('./locales/it.json').then(dictionary)
    },
    // The profile page's address book: lazy, so the form does not join the eager entry chunk.
    slots: {
        'profile-sections': [
            defineAsyncComponent(() => import('./components/ProfileAddresses.vue'))
        ]
    }
} satisfies AppModule;
