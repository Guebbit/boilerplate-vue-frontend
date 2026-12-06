/**
 * @module
 * Module manifest for `admin-key`: the empty tier's only sign-in, one shared key typed into one
 * field. It declares the `session` credential, so a build with an account module cannot also
 * ship this one (the registry refuses a second).
 *
 * @see boilerplate-node-backend/docs/modules/admin-key.md
 */
import { dictionary } from '@/kernel/registry';
import type { AppModule } from '@/kernel/registry';
import routes from './routes';
import { adminKeySession } from './session';

/**
 * The admin-key domain: a key screen and the credential the shell sends with every request.
 *
 * Depends on no sibling. Subdomain: `generic`.
 */
export default {
    name: 'admin-key',
    session: adminKeySession,
    routes,
    locales: {
        en: () => import('./locales/en.json').then(dictionary),
        it: () => import('./locales/it.json').then(dictionary)
    }
} satisfies AppModule;
