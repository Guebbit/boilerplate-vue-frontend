/**
 * @module
 * Module manifest for `admin-key`: the empty tier's only sign-in, in dev and e2e builds, one
 * shared key typed into one field. It declares the `session` credential, so a build with an account
 * module cannot also ship this one (the registry refuses a second). Its one storage key is listed
 * on `site`'s privacy page, through the `privacy-storage` slot.
 *
 * @see docs/modules/admin-key.md#what-it-does
 */
import { defineAsyncComponent } from 'vue';
import { dictionary } from '@/kernel/registry';
import type { AppModule } from '@/kernel/registry';
import routes from './routes';
import { adminKeySession } from './session';

/** Dev and e2e builds only: a production build ships no key screen, no key storage and no storage row. */
const keyScreen = import.meta.env.DEV || import.meta.env.VITE_E2E === 'true';

/**
 * The admin-key domain: a key screen and the credential the shell sends with every request.
 *
 * Depends on no sibling. Subdomain: `generic`.
 */
export default {
    name: 'admin-key',
    session: keyScreen ? adminKeySession : undefined,
    routes: keyScreen ? routes : [],
    responseSchemas: () => import('./response-schemas').then((m) => m.adminKeyResponseSchemas),
    // Development only: Vite folds `import.meta.env.DEV` to false in a build, so no text reaches production.
    devBlocks: import.meta.env.DEV
        ? [
              {
                  title: 'The shared admin key',
                  docs: 'docs/modules/admin-key.md',
                  lines: [
                      {
                          text: 'Enter the key: the only way to sign in on this tier',
                          route: 'Login'
                      },
                      {
                          text: 'No key set, no sign-in: guarded routes answer 401',
                          serverOnly: true
                      }
                  ]
              }
          ]
        : undefined,
    locales: {
        en: () => import('./locales/en.json').then(dictionary),
        it: () => import('./locales/it.json').then(dictionary)
    },
    slots: keyScreen
        ? {
              'privacy-storage': [
                  defineAsyncComponent(() => import('./components/AdminKeyStorageRows.vue'))
              ]
          }
        : undefined
} satisfies AppModule;
