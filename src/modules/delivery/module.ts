/**
 * @module
 * App-module manifest: a plain object satisfying `AppModule`, registering this module's
 * response schemas and locale loaders. No routes — see the doc on the default export for why.
 */

import { dictionary } from '@/kernel/registry';
import type { AppModule } from '@/kernel/registry';

/**
 * Shipping methods and shipments — components, not pages.
 *
 * No routes and no navigation: the selector lives on the cart, the parcel panel on the order,
 * both mounted by their owners through this module's barrel (cart → delivery, orders →
 * delivery). Deleting this module removes the selector and the panels, and checkouts simply stop
 * carrying shipping.
 *
 * Shipping is specific to how this shop operates but is not what anyone buys. Two components
 * and a store — supporting, and deliberately page-less.
 *
 * Context map: `docs/modules/delivery.md` § "Its neighbourhood".
 */
export default {
    name: 'delivery',
    // Development only: Vite folds `import.meta.env.DEV` to false in a build, so no text reaches production.
    devBlocks: import.meta.env.DEV
        ? [
              {
                  title: 'Shipping',
                  docs: 'docs/modules/delivery.md',
                  lines: [
                      {
                          text: 'Choose a shipping method at checkout',
                          route: 'Cart',
                          routeOf: 'cart'
                      },
                      {
                          text: 'An order lists its fulfillment orders and shipments',
                          route: 'OrdersList',
                          routeOf: 'orders'
                      },
                      {
                          text: 'The fulfillment tab of the staff preorder board',
                          route: 'PreordersBoard',
                          routeOf: 'inventory'
                      }
                  ]
              }
          ]
        : undefined,
    loadingKeys: ['delivery'],
    routes: [],
    responseSchemas: () => import('./response-schemas').then((m) => m.deliveryResponseSchemas),
    locales: {
        en: () => import('./locales/en.json').then(dictionary),
        it: () => import('./locales/it.json').then(dictionary)
    }
} satisfies AppModule;
