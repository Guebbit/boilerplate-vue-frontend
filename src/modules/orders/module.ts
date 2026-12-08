/**
 * @module
 * Module manifest: wires the orders routes, nav entry, response schemas and
 * locale loaders into the app's module registry.
 */
import { defineAsyncComponent } from 'vue';
import { ClipboardList, ReceiptText, ShieldAlert } from 'lucide-vue-next';
import type { AuditFlag } from '@api';
import { dictionary } from '@/kernel/registry';
import type { AppModule } from '@/kernel/registry';
import { useWorkCount } from '@/kernel/work-counts.ts';
import routes from './routes';
import { useHeldAccountsBadge } from './composables/use-held-accounts-badge';

/**
 * Orders: a customer's own order history, and the admin screens that edit an order's status.
 *
 * The customer's history, the staff's own page over the same list (`SalesOrders`), the payments
 * admin status screens. Where the shop's outcome becomes visible — but the invariants that decide a
 * status live behind the API, not here.
 *
 * Context map: `docs/modules/orders.md` § "Its neighbourhood".
 *
 * Subdomain: `core`.
 */
export default {
    name: 'orders',
    // Development only: Vite folds `import.meta.env.DEV` to false in a build, so no text reaches production.
    devBlocks: import.meta.env.DEV
        ? [
              {
                  title: 'Orders',
                  docs: 'docs/modules/orders.md',
                  lines: [
                      {
                          text: 'My orders; one order, its detail and its payment',
                          route: 'OrdersList'
                      },
                      { text: 'Every order, for staff', route: 'SalesOrders' },
                      { text: 'Create an order for a customer', route: 'OrderCreate' },
                      { text: "Change an order's status: from its page", route: 'SalesOrders' },
                      { text: 'Accounts held from buying: review them', route: 'HeldAccounts' }
                  ]
              }
          ]
        : undefined,
    loadingKeys: ['orders'],
    routes,
    // The staff page of an order, for the audit log and the bell: an audit row about one, and the
    // parked events of the money, returns, shipping and stock families, which are ordered per
    // order and so key on the order id. Declared here because this module owns the route.
    auditTargets: { order: 'OrderTarget' },
    // The audit log's "own order" filter and badge: a staff member acting on their own order.
    // `satisfies` ties the name to the contract without a runtime `@api` import (specs mock it).
    auditFlags: ['ownOrder' satisfies AuditFlag],
    eventTargets: {
        order: 'OrderTarget',
        payment: 'OrderTarget',
        return: 'OrderTarget',
        shipment: 'OrderTarget',
        fulfillment_order: 'OrderTarget',
        inventory: 'OrderTarget'
    },
    navigation: [
        {
            name: 'OrdersList',
            label: 'navigation.label-orders',
            plural: 1,
            order: 90,
            section: 'account',
            icon: ReceiptText
        },
        {
            name: 'SalesOrders',
            label: 'navigation.label-sales-orders',
            plural: 1,
            order: 55,
            section: 'admin',
            group: 'navigation.group-sales',
            icon: ClipboardList,
            // Orders paid and not yet with a carrier: the shop-tasks summary, see `@/kernel/work-counts`.
            badge: () => useWorkCount('salesOrders')
        },
        {
            name: 'HeldAccounts',
            label: 'navigation.label-held-accounts',
            plural: 2,
            order: 56,
            section: 'admin',
            group: 'navigation.group-sales',
            icon: ShieldAlert,
            // Accounts the shop flagged for review that nobody acted on: the held list's own total.
            badge: () => useHeldAccountsBadge()
        }
    ],
    slots: {
        // The buyer's own notice: the profile page and the cart ask each module for their panels.
        'profile-sections': [
            defineAsyncComponent(() => import('./components/PurchaseHoldNotice.vue'))
        ],
        'cart-notices': [defineAsyncComponent(() => import('./components/PurchaseHoldNotice.vue'))]
    },
    tours: [
        {
            tour: 'order-staff',
            id: 'payment',
            target: 'order-payment',
            title: 'order-tour.payment-title',
            body: 'order-tour.payment-body',
            order: 10
        },
        {
            tour: 'order-staff',
            id: 'shipment',
            target: 'order-shipment',
            title: 'order-tour.shipment-title',
            body: 'order-tour.shipment-body',
            order: 20
        },
        {
            tour: 'order-staff',
            id: 'timeline',
            target: 'order-timeline',
            title: 'order-tour.timeline-title',
            body: 'order-tour.timeline-body',
            order: 30
        }
    ],
    responseSchemas: () => import('./response-schemas').then((m) => m.ordersResponseSchemas),
    locales: {
        en: () => import('./locales/en.json').then(dictionary),
        it: () => import('./locales/it.json').then(dictionary)
    }
} satisfies AppModule;
