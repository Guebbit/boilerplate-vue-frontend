/**
 * @module
 * App-module manifest for `site`: who runs the site. A plain object satisfying `AppModule`.
 */
import { defineAsyncComponent } from 'vue';
import { dictionary } from '@/kernel/registry';
import type { AppModule } from '@/kernel/registry';
import routes from './routes';
import { staticPageRouteName } from '@/infrastructure/static-pages.ts';

/**
 * The slots this module owns: the cookies-and-storage table, the privacy checklist and the operator
 * block. Their names live here, not in the kernel, so deleting this folder takes them with it.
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
        /**
         * The red box's checklist on the privacy page; receives nothing. A contribution is one or
         * more `<li>` (a `LegalChecklistItem` each) naming the text its own module's data needs.
         */
        'privacy-sections': true;
        /**
         * The page that says who runs the site (the Terms page of a sign-in module); receives
         * nothing. `site` fills it with the operator block.
         */
        'operator-identity': true;
    }
}

/**
 * The operator's identity (`GET /config`, `operator`) and the pages that need it: the privacy page,
 * the legal notice, the footer line and the block on a sign-in module's Terms page.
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
    // Development only: Vite folds `import.meta.env.DEV` to false in a build, so no text reaches production.
    devBlocks: import.meta.env.DEV
        ? [
              {
                  title: 'Who runs this',
                  docs: 'docs/modules/site.md',
                  lines: [
                      {
                          text: "Operator's identity, in the footer and on the Legal page",
                          route: staticPageRouteName('legal')
                      },
                      { text: 'Privacy and cookies', route: staticPageRouteName('privacy') },
                      {
                          text: 'Privacy, Terms and the legal page open with a red box that says which text the operator must write'
                      },
                      {
                          text: 'Optional on this module: until the backend sets NODE_LEGAL_*, no footer line and the Legal page opens with the red box; a module that sells refuses to start without it',
                          serverOnly: true
                      }
                  ]
              }
          ]
        : undefined,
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
