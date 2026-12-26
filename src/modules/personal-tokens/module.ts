/**
 * @module
 * Module manifest: wires the personal-tokens routes, nav entries, response schemas and locale
 * loaders into the app's module registry.
 */
import { KeySquare } from 'lucide-vue-next';
import { dictionary } from '@/kernel/registry';
import type { AppModule } from '@/kernel/registry';
import routes from './routes';

/**
 * Personal access tokens: a person mints a `pat_…` token for their own script, and staff see and
 * revoke everyone's.
 *
 * Depends on nothing. Outside the e-commerce standard (`docs/modules/personal-tokens.md`), so it
 * is deletable whole.
 *
 * Context map: `docs/modules/personal-tokens.md` § "Its neighbourhood".
 *
 * Subdomain: `generic`.
 */
export default {
    name: 'personal-tokens',
    // Development only: Vite folds `import.meta.env.DEV` to false in a build, so no text reaches production.
    devBlocks: import.meta.env.DEV
        ? [
              {
                  title: 'Personal tokens',
                  docs: 'docs/modules/personal-tokens.md',
                  lines: [
                      { text: 'Your tokens, their state, revoke', route: 'PersonalTokensList' },
                      {
                          text: 'Make one from a list of what you may do, with a curl line to try it',
                          route: 'PersonalTokenCreate'
                      },
                      {
                          text: "Staff find anyone's token by its public name or owner, and revoke it",
                          route: 'PersonalTokensAll'
                      },
                      {
                          text: 'A token never does more than its owner can; a password change or sign-out-everywhere ends it; three mails',
                          serverOnly: true
                      }
                  ]
              }
          ]
        : undefined,
    loadingKeys: ['personal-tokens'],
    routes,
    navigation: [
        {
            name: 'PersonalTokensList',
            label: 'navigation.label-personal-tokens',
            order: 71,
            section: 'account',
            icon: KeySquare
        },
        {
            name: 'PersonalTokensAll',
            label: 'navigation.label-all-personal-tokens',
            order: 52,
            section: 'admin',
            icon: KeySquare
        }
    ],
    responseSchemas: () =>
        import('./response-schemas').then((m) => m.personalTokensResponseSchemas),
    locales: {
        en: () => import('./locales/en.json').then(dictionary),
        it: () => import('./locales/it.json').then(dictionary)
    }
} satisfies AppModule;
