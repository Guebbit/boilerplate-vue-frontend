/**
 * @module
 * THE registry: which domains this build serves.
 *
 * Adding a domain is one folder under `src/modules/` plus one line here. Removing one is `rm -rf`
 * plus deleting its line — and if anything else breaks, that break is real coupling worth seeing
 * rather than a chore worth automating away.
 *
 * Order decides the order route records are spliced into the tree, which vue-router's own ranking
 * makes irrelevant for distinct paths. Keep it alphabetical so diffs stay boring.
 */

import type { AppModule } from '@/kernel/registry';
import account from '@/modules/account/module';
import addresses from '@/modules/addresses/module';
import antibot from '@/modules/antibot/module';
import apiKeys from '@/modules/api-keys/module';
import cart from '@/modules/cart/module';
import delivery from '@/modules/delivery/module';
import example from '@/modules/example/module';
import inventory from '@/modules/inventory/module';
import locales from '@/modules/locales/module';
import notifications from '@/modules/notifications/module';
import observability from '@/modules/observability/module';
import orders from '@/modules/orders/module';
import payments from '@/modules/payments/module';
import products from '@/modules/products/module';
import returns from '@/modules/returns/module';
import shop from '@/modules/shop/module';
import shopTasks from '@/modules/shop-tasks/module';
import site from '@/modules/site/module';
import stats from '@/modules/stats/module';
import stockAlerts from '@/modules/stock-alerts/module';
import tasks from '@/modules/tasks/module';
import users from '@/modules/users/module';
import webhooks from '@/modules/webhooks/module';
import wishlist from '@/modules/wishlist/module';

/**
 * Every domain module wired into this build, in the order their routes are spliced in.
 */
export const enabledModules: AppModule[] = [
    account,
    addresses,
    antibot,
    apiKeys,
    cart,
    delivery,
    example,
    inventory,
    locales,
    notifications,
    observability,
    orders,
    payments,
    products,
    returns,
    shop,
    shopTasks,
    site,
    stats,
    stockAlerts,
    tasks,
    users,
    webhooks,
    wishlist
];
