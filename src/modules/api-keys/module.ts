/**
 * @module
 * Module manifest: wires the api-keys routes, nav entry, response schemas and locale loaders
 * into the app's module registry.
 */
import { KeyRound } from 'lucide-vue-next';
import { dictionary } from '@/kernel/registry';
import type { AppModule } from '@/kernel/registry';
import routes from './routes';

/**
 * Machine-to-machine credential management: minting and revoking `sk_...` keys a caller uses in
 * place of a session.
 *
 * Depends on nothing. Only `admin` holds the `ApiKey` rules today, so the nav entry and both routes
 * disappear for anyone else — `meta.can` is evaluated against the server's published rules, not a
 * role name.
 *
 * Context map: `docs/modules/api-keys.md` § "Its neighbourhood".
 *
 * Subdomain: `generic`.
 */
export default {
    name: 'api-keys',
    // Development only: Vite folds `import.meta.env.DEV` to false in a build, so no text reaches production.
    devBlocks: import.meta.env.DEV
        ? [
              {
                  title: 'Programs',
                  docs: 'docs/modules/api-keys.md',
                  lines: [
                      { text: 'Keys, their state, revoke', route: 'ApiKeysList' },
                      {
                          text: 'A revoke says what it leaves running and links to what the key did',
                          route: 'ApiKeysList'
                      },
                      { text: 'Mint one, with a curl line to try it', route: 'ApiKeyCreate' },
                      {
                          text: 'A new key gets only rules its maker holds, kept after a demotion or departure; ends on log-out everywhere, a reset or an undone email change; four mails',
                          serverOnly: true
                      }
                  ]
              }
          ]
        : undefined,
    loadingKeys: ['api-keys'],
    routes,
    navigation: [
        {
            name: 'ApiKeysList',
            label: 'navigation.label-api-keys',
            plural: 2,
            order: 51,
            section: 'admin',
            icon: KeyRound
        }
    ],
    responseSchemas: () => import('./response-schemas').then((m) => m.apiKeysResponseSchemas),
    locales: {
        en: () => import('./locales/en.json').then(dictionary),
        it: () => import('./locales/it.json').then(dictionary)
    }
} satisfies AppModule;
