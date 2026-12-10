/**
 * @module
 * App-module manifest: a route-less UI module. It contributes the human-check widget to the
 * `human-check` slot, which every form that sends an antibot token renders, and a note to the
 * privacy page's storage table.
 */
import { defineAsyncComponent } from 'vue';
import { publicConfig } from '@/infrastructure/config.ts';
import { dictionary } from '@/kernel/registry';
import type { AppModule } from '@/kernel/registry';

/**
 * The human-check widget, lazy: `HumanCheck.vue` imports `altcha`, and a static import here would
 * pull the vendor widget into the entry chunk (`tests/cross-cutting/entry-chunk-budget.spec.ts`).
 *
 * Context map: `docs/modules/antibot.md`.
 */
export default {
    name: 'antibot',
    // Development only: Vite folds `import.meta.env.DEV` to false in a build, so no text reaches production.
    devBlocks: import.meta.env.DEV
        ? [
              {
                  title: 'Human check',
                  docs: 'docs/modules/antibot.md',
                  lines: [
                      {
                          text: 'The challenge on sign-up, reset and repeated bad sign-ins, when a provider is set',
                          route: 'Signup',
                          routeOf: 'account'
                      },
                      {
                          text: 'Provider, budgets and email policy:',
                          detail: () => {
                              const config = publicConfig.value;
                              return config
                                  ? `${config.antibot.provider}; identity budgets always on; email policy: ${config.antibot.rungs.emailPolicy}`
                                  : 'unknown: the API did not answer';
                          }
                      },
                      { text: 'The check itself', serverOnly: true }
                  ]
              }
          ]
        : undefined,
    routes: [],
    slots: {
        'human-check': [defineAsyncComponent(() => import('./components/HumanCheck.vue'))],
        // Names Cloudflare on the privacy page when the check is Turnstile.
        'privacy-storage': [
            defineAsyncComponent(() => import('./components/TurnstileStorageNote.vue'))
        ]
    },
    locales: {
        en: () => import('./locales/en.json').then(dictionary),
        it: () => import('./locales/it.json').then(dictionary)
    }
} satisfies AppModule;
