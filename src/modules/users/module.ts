/**
 * @module
 * Module manifest: wires the users routes, nav entry, response schemas and
 * locale loaders into the app's module registry.
 */
import { Users } from 'lucide-vue-next';
import { dictionary } from '@/kernel/registry';
import type { AppModule } from '@/kernel/registry';
import routes from './routes';

/**
 * User administration: the admin-only list, detail, create and edit screens.
 *
 * Depends on nothing. It is the account module that reads this one — for the field rules every
 * signup and password form shares — and not the reverse: a user record exists whether or not
 * anyone is signed in.
 *
 * An admin CRUD over a user record with an email and an admin flag — the same problem in every
 * application that has ever had one.
 *
 * Context map: `docs/modules/users.md` § "Its neighbourhood".
 *
 * Subdomain: `generic`.
 */
export default {
    name: 'users',
    // Development only: Vite folds `import.meta.env.DEV` to false in a build, so no text reaches production.
    devBlocks: import.meta.env.DEV
        ? [
              {
                  title: 'Accounts, by staff',
                  docs: 'docs/modules/users.md',
                  lines: [
                      { text: 'Search, filter, sort; delete, restore, erase', route: 'UsersList' },
                      { text: 'Create, with a set-up mail', route: 'UserCreate' },
                      { text: 'One account: state, picture, role, history', route: 'UsersList' },
                      { text: 'Erasure across modules, phone encryption', serverOnly: true }
                  ]
              }
          ]
        : undefined,
    loadingKeys: ['users'],
    routes,
    // The staff page of an account, for the audit log and the bell. An erased account has no page.
    auditTargets: { user: 'UserTarget' },
    eventTargets: { user: 'UserTarget', 'user.erased': false },
    navigation: [
        {
            name: 'UsersList',
            label: 'navigation.label-users-list',
            plural: 2,
            order: 50,
            section: 'admin',
            icon: Users
        }
    ],
    responseSchemas: () => import('./response-schemas').then((m) => m.usersResponseSchemas),
    locales: {
        en: () => import('./locales/en.json').then(dictionary),
        it: () => import('./locales/it.json').then(dictionary)
    }
} satisfies AppModule;
