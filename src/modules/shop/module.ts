/**
 * @module
 * App-module manifest: a plain object satisfying `AppModule`. No routes, no navigation: the
 * module loads the shop's settings at boot, validates their response, and contributes the
 * storefront landing to the Home page.
 */

import { dictionary } from '@/kernel/registry';
import type { AppModule } from '@/kernel/registry';
import { loadShop } from './shop';
import ShopLanding from './components/ShopLanding.vue';

/**
 * The shop's settings, loaded once at boot, and the storefront landing on the Home page.
 *
 * Page-less and owned by the shop tier: deleting it removes the load and
 * its readers together, and the core, which reads `GET /config`, never notices.
 *
 * Context map: `docs/modules/shop.md`.
 */
export default {
    name: 'shop',
    // Development only: Vite folds `import.meta.env.DEV` to false in a build, so no text reaches production.
    devBlocks: import.meta.env.DEV
        ? [
              {
                  title: 'Shop settings',
                  docs: 'docs/modules/shop.md',
                  lines: [
                      {
                          text: 'Currency, decimal places, ship-to countries, backorder promise and time zone, read once from the API'
                      },
                      { text: 'The storefront landing on the Home page', route: 'Home' }
                  ]
              }
          ]
        : undefined,
    routes: [],
    responseSchemas: () => import('./response-schemas').then((m) => m.shopResponseSchemas),
    locales: {
        en: () => import('./locales/en.json').then(dictionary),
        it: () => import('./locales/it.json').then(dictionary)
    },
    /*
     * The Home page's landing, imported statically on purpose: it is the page, so a lazy chunk
     * would land after the route's own and shift the page (content and a scrollbar appearing).
     */
    slots: {
        home: [ShopLanding]
    },
    setup: () => {
        /** loadShop never rejects (it logs and leaves the shop empty), so a floating promise is safe. */
        // eslint-disable-next-line @typescript-eslint/no-floating-promises -- see above
        void loadShop();
    }
} satisfies AppModule;
