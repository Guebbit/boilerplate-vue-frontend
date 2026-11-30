/**
 * @module
 * Module manifest for `account`. A plain object satisfying `AppModule`, spliced into the kernel
 * registry by name — the routes, nav entry, response schemas and locale loaders declared here are
 * what "having this module enabled" means.
 */
import { defineAsyncComponent } from 'vue';
import { IdCard } from 'lucide-vue-next';
import { dictionary } from '@/kernel/registry';
import type { AppModule } from '@/kernel/registry';
import type { SessionCredential } from '@/infrastructure/session';
import { useCredentialStore } from './stores/credential';
import { onUnauthorized } from './session-refresh';
import { persistLocalePreference } from './locale-preference';
import routes from './routes';

/**
 * The slot this module's Terms page owns. Its name lives here, not in the kernel, so deleting this
 * folder takes it with it.
 */
declare module '@/kernel/slots' {
    /**
     * The name belongs to the module being augmented, not to this one: declaration merging only
     * works against the exact interface it declares.
     */
    interface SlotNames {
        /**
         * `account`'s Terms page, where it says who runs the site; receives nothing. `site` puts the
         * operator block here.
         */
        'operator-identity': true;
    }
}

/**
 * How this module proves a session to the shell. Each member reads the credential store inside the
 * call, never at module scope: the manifest is read before Pinia is installed.
 */
const session: SessionCredential = {
    authorize: (config) => {
        const { accessToken } = useCredentialStore();
        // `cookie` mode has no token: the HttpOnly cookie rides along on its own (`withCredentials`).
        if (accessToken) config.headers.Authorization = `Bearer ${accessToken}`;
    },
    authorizeFetch: (headers) => {
        const { accessToken } = useCredentialStore();
        // `cookie` mode has no token: `credentials: 'include'` carries the session cookie.
        if (accessToken) headers.Authorization = `Bearer ${accessToken}`;
    },
    hasSession: () => useCredentialStore().hasSession,
    restore: () => useCredentialStore().restore(),
    onUnauthorized,
    noteActivity: () => {
        useCredentialStore().noteActivity();
    },
    persistLocale: persistLocalePreference
};

/**
 * The visitor's own account: login, signup, profile, password reset and account deletion.
 *
 * Reaches into `users` for the field rules, not the screens — every form validates against
 * `usersSchema`/`usersPasswordSchema` from the users barrel, so "what makes a valid username" is
 * answered once for the person editing their own record and for the admin editing someone else's.
 *
 * The session's PROOF is in here (`stores/credential.ts`), handed to the shell as the one `session`
 * credential below, so a build without this module is a guest everywhere. Who the visitor IS
 * (`viewer`, the rules, `isAuth`) stays in `infrastructure/session`, because the router guards
 * have to read them before any domain code runs. This module also owns the user's editable record.
 *
 * Login, signup, password reset. There is no version of this that is a competitive advantage,
 * and the client half is thinner still — it renders forms over rules the server owns.
 *
 * Context map: `docs/modules/account.md` § "Its neighbourhood".
 *
 * Subdomain: `generic`.
 */
export default {
    name: 'account',
    loadingKeys: ['account'],
    session,
    /**
     * The public config (`GET /config`: session mode, OAuth providers, human check), read once at
     * boot. A sign-in on a fresh tab adopts its session by the mode, and no `isAuth` cookie exists
     * yet to trigger the read in the restore guard. Every other reader shares this one request;
     * never rejects.
     */
    setup: () => {
        // eslint-disable-next-line @typescript-eslint/no-floating-promises -- loadSessionMode never rejects (a failed read is dropped and retried)
        void useCredentialStore().loadSessionMode();
    },
    routes,
    // Account events are about the account's own record, so a parked one opens its page.
    eventTargets: { account: 'UserTarget' },
    navigation: [
        {
            name: 'Profile',
            label: 'navigation.label-profile',
            plural: 2,
            order: 70,
            section: 'account',
            icon: IdCard
        }
    ],
    responseSchemas: () => import('./response-schemas').then((m) => m.accountResponseSchemas),
    locales: {
        en: () => import('./locales/en.json').then(dictionary),
        it: () => import('./locales/it.json').then(dictionary)
    },
    // The shell's banners and dialogs: lazy, so none joins the eager entry chunk.
    slots: {
        // Its own cookies and storage keys, listed on the privacy page.
        'privacy-storage': [
            defineAsyncComponent(() => import('./components/AccountStorageRows.vue'))
        ],
        'app-banners': [
            defineAsyncComponent(() => import('./components/AppVerificationBanner.vue')),
            defineAsyncComponent(() => import('./components/AppStaffEnrollmentBanner.vue'))
        ],
        'app-dialogs': [
            defineAsyncComponent(() => import('./components/ReauthDialog.vue')),
            defineAsyncComponent(() => import('./components/IdleSessionDialog.vue'))
        ]
    }
} satisfies AppModule;
