/**
 * @module
 * App-module manifest for `site`: who runs the shop. A plain object satisfying `AppModule`.
 */
import { defineAsyncComponent } from 'vue';
import { dictionary } from '@/kernel/registry';
import type { AppModule } from '@/kernel/registry';
import routes from './routes';

/**
 * The operator's identity (`GET /config`, `operator`) and the pages that need it: the privacy page,
 * the legal notice, the footer line and the block on `account`'s terms page.
 *
 * Every contribution is lazy, so none joins the eager entry chunk. It reaches no sibling: the terms
 * page and the storage rows of other modules arrive through slots.
 *
 * Context map: `docs/modules/site.md`.
 *
 * Subdomain: `generic`.
 */
export default {
    name: 'site',
    routes,
    locales: {
        en: () => import('./locales/en.json').then(dictionary),
        it: () => import('./locales/it.json').then(dictionary)
    },
    slots: {
        'app-footer': [defineAsyncComponent(() => import('./components/FooterOperator.vue'))],
        'operator-identity': [
            defineAsyncComponent(() => import('./components/OperatorIdentityBlock.vue'))
        ]
    }
} satisfies AppModule;
