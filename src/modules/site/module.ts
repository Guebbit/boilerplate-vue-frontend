/**
 * @module
 * App-module manifest for `site`: who runs the site. A plain object satisfying `AppModule`.
 */
import { defineAsyncComponent } from 'vue';
import { dictionary } from '@/kernel/registry';
import type { AppModule } from '@/kernel/registry';
import routes from './routes';

/**
 * The slot this module's cookies-and-storage table owns. Its name lives here, not in the kernel, so
 * deleting this folder takes it with it.
 */
declare module '@/kernel/slots' {
    /**
     * The name belongs to the module being augmented, not to this one: declaration merging only
     * works against the exact interface it declares.
     */
    interface SlotNames {
        /**
         * `site`'s cookies-and-storage table; receives nothing. A contribution is one `<tbody>` holding
         * the rows of the cookies and storage keys its own module leaves behind.
         */
        'privacy-storage': true;
    }
}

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
