/**
 * @module
 * Module manifest: wires this domain's routes, navigation entry, response schemas and locale
 * loaders into the app's module registry.
 */
import { Package } from 'lucide-vue-next';
import { dictionary } from '@/kernel/registry';
import type { AppModule } from '@/kernel/registry';
import routes from './routes';

/**
 * The slots this module's views own. Their names live here, not in the kernel, so deleting this
 * folder takes them with it.
 */
declare module '@/kernel/slots' {
    /**
     * The name belongs to the module being augmented, not to this one: declaration merging only
     * works against the exact interface it declares.
     */
    interface SlotNames {
        /**
         * The storefront buttons on the product page; receives `{ product }`.
         */
        'product-actions': true;
        /**
         * The product create form, beside its fields; receives `{ registerAfterCreate }`, a
         * function taking a step to run with the new product's id once it exists. Stock is not a
         * product field, so `inventory` puts its opening-stock field here.
         */
        'product-create-extras': true;
        /**
         * A product view that shows stock (the list, the page) renders it so the availability of
         * what is on screen is read; receives `{ productIds, staleTime, withStockCount }` and
         * renders nothing. A slot, not an import, because `inventory` owns the read and `products`
         * cannot depend on it; the value comes back through the state `products` publishes
         * (`<module>/availability.ts`).
         */
        'availability-watch': true;
    }
}

/**
 * The product catalogue: a public list and detail, plus admin create and edit.
 *
 * Storefront buttons arrive by contribution, not import: the product page hosts a
 * `product-actions` slot, and `cart` and `wishlist` each put their button into it from their own
 * manifests. `cart` and `wishlist` read the catalogue back through this module's barrel
 * (`useProductLines`), which is why the arrows point at `products` and none point out of it.
 *
 * One call reaches out: the edit form asks `delivery` how many paid orders a later release date
 * would tell (`composables/use-release-date-confirm.ts`), and saves without it if that fails.
 *
 * What a shop sells is the shop, and the catalogue is the screen a visitor spends their time
 * on. The client half owns the browsing experience; the server owns the prices.
 *
 * Context map: `docs/modules/products.md` § "Its neighbourhood".
 *
 * Subdomain: `core`.
 */
export default {
    name: 'products',
    // Development only: Vite folds `import.meta.env.DEV` to false in a build, so no text reaches production.
    devBlocks: import.meta.env.DEV
        ? [
              {
                  title: 'Catalogue',
                  docs: 'docs/modules/products.md',
                  lines: [
                      {
                          text: 'The list: a grid for shoppers, a table for staff; a product opens from it',
                          route: 'ProductsList'
                      },
                      { text: 'Create a product', route: 'ProductCreate' },
                      { text: 'Edit a product: from its page', route: 'ProductsList' },
                      { text: 'The cart, wishlist and notify-me buttons sit on the product page' }
                  ]
              }
          ]
        : undefined,
    loadingKeys: ['products'],
    routes,
    // The staff page of a product, for the audit log and the bell. A deleted product has no page.
    auditTargets: { product: 'ProductTarget' },
    eventTargets: { product: 'ProductTarget', 'product.deleted': false },
    navigation: [
        {
            name: 'ProductsList',
            label: 'navigation.label-products-list',
            plural: 2,
            order: 60,
            section: 'main',
            icon: Package
        }
    ],
    responseSchemas: () => import('./response-schemas').then((m) => m.productsResponseSchemas),
    locales: {
        en: () => import('./locales/en.json').then(dictionary),
        it: () => import('./locales/it.json').then(dictionary)
    }
} satisfies AppModule;
