/**
 * @module
 * Module manifest: wires the returns routes, nav entry, response schemas and locale loaders into
 * the app's module registry.
 */
import { Undo2 } from 'lucide-vue-next';
import { dictionary } from '@/kernel/registry';
import type { AppModule } from '@/kernel/registry';
import { useWorkCount } from '@/kernel/work-counts.ts';
import routes from './routes';

/**
 * Returns: the customer's own returns, the staff queue that approves and receives them, and the
 * EU withdrawal button.
 *
 * A return is its own object beside the order — the withdrawal button is its create call, not a
 * separate endpoint. The order page mounts this module's `WithdrawalPanel`; a return links back to
 * its order by route name.
 *
 * Context map: `docs/modules/returns.md` § "Its neighbourhood".
 *
 * Subdomain: `supporting`.
 */
export default {
    name: 'returns',
    // Development only: Vite folds `import.meta.env.DEV` to false in a build, so no text reaches production.
    devBlocks: import.meta.env.DEV
        ? [
              {
                  title: 'Returns',
                  docs: 'docs/modules/returns.md',
                  lines: [
                      {
                          text: 'My returns: faulty or wrong goods, part-orders',
                          route: 'ReturnsList'
                      },
                      {
                          text: 'The staff queue: approve and receive',
                          route: 'SalesReturns'
                      },
                      {
                          text: 'The EU "withdraw from contract here" button, and cancelling what has not shipped, on an order',
                          route: 'OrdersList',
                          routeOf: 'orders'
                      }
                  ]
              }
          ]
        : undefined,
    loadingKeys: ['returns'],
    routes,
    navigation: [
        {
            name: 'ReturnsList',
            label: 'navigation.label-returns',
            plural: 1,
            order: 92,
            section: 'account',
            icon: Undo2
        },
        {
            name: 'SalesReturns',
            label: 'navigation.label-sales-returns',
            plural: 1,
            order: 59,
            section: 'admin',
            group: 'navigation.group-sales',
            icon: Undo2,
            // Returns waiting for a decision: the shop-tasks summary, see `@/kernel/work-counts`.
            badge: () => useWorkCount('returns')
        }
    ],
    responseSchemas: () => import('./response-schemas').then((m) => m.returnsResponseSchemas),
    locales: {
        en: () => import('./locales/en.json').then(dictionary),
        it: () => import('./locales/it.json').then(dictionary)
    }
} satisfies AppModule;
