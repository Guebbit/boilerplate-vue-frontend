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
import { saveConsentAnswers } from './consent-preference';
import routes from './routes';
import { staticPageRouteName } from '@/infrastructure/static-pages.ts';
import { publicConfig } from '@/infrastructure/config.ts';

/**
 * The slot this module owns: the Terms page's list of what the operator must still write.
 */
declare module '@/kernel/slots' {
    /**
     * The name belongs to the module being augmented, not to this one: declaration merging only
     * works against the exact interface it declares.
     */
    interface SlotNames {
        /**
         * The checklist in the red box on the Terms page; receives nothing. A contribution is one or
         * more `<li>`, each a `LegalChecklistItem` naming the terms its own module's sales need, or
         * a larger item with nested content.
         */
        'terms-sections': true;
    }
}

/**
 * How this module proves a session to the shell. Each member reads the credential store inside the
 * call, never at module scope: the manifest is read before Pinia is installed.
 */
const session: SessionCredential = {
    authorize: (headers) => {
        const { accessToken } = useCredentialStore();
        // `cookie` mode has no token: the HttpOnly cookie rides along on its own (`withCredentials`).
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
    // Development only: Vite folds `import.meta.env.DEV` to false in a build, so no text reaches production.
    devBlocks: import.meta.env.DEV
        ? [
              {
                  title: 'Sign up, sign in, two-factor, OAuth, sessions, data export, deletion',
                  docs: 'docs/modules/account.md',
                  lines: [
                      { text: 'Sign up, with the address verified by mail', route: 'Signup' },
                      {
                          text: 'Sign in; second step; restore an account in its grace',
                          route: 'Login'
                      },
                      {
                          text: 'Reset a password by mail; a breached one is refused',
                          route: 'PasswordResetRequest'
                      },
                      {
                          text: 'Profile: details, picture, email change and undo, password, two-factor, devices, connected providers, about, permissions',
                          route: 'Profile'
                      },
                      { text: 'Ask for my data, download it', route: 'AccountExportDownload' },
                      {
                          text: 'Terms, the version accepted at sign-up',
                          route: staticPageRouteName('terms')
                      },
                      {
                          text: 'Erase inactive or deleted accounts, forget old emails: scheduled jobs',
                          route: 'Admin',
                          routeOf: 'observability'
                      },
                      {
                          text: 'How sessions are kept:',
                          detail: () =>
                              publicConfig.value?.session.mode ?? 'unknown: the API did not answer'
                      },
                      { text: 'Mails and request budgets', serverOnly: true }
                  ]
              },
              {
                  module: 'access',
                  title: 'Roles and permissions',
                  lines: [
                      { text: 'What I may do', route: 'Profile' },
                      {
                          text: 'Give or take a role, block or unblock',
                          route: 'UsersList',
                          routeOf: 'users'
                      },
                      {
                          text: 'Two worlds: the site and the installation; the operator sees only the second',
                          route: 'Admin',
                          routeOf: 'observability'
                      },
                      { text: 'Who holds a permission; which roles exist', serverOnly: true }
                  ]
              }
          ]
        : undefined,
    loadingKeys: ['account'],
    session,
    /**
     * Two things, once, at boot:
     *
     * - the public config (`GET /config`: session mode, OAuth providers, human check). A sign-in on
     *   a fresh tab adopts its session by the mode, and no `__Host-isAuth` cookie exists yet to
     *   trigger the read in the restore guard. Every other reader shares this one request; never
     *   rejects;
     * - the listener that saves the statistics banner's answer to the account, on any page.
     */
    setup: () => {
        saveConsentAnswers();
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
        // What its own data needs written on the privacy page: the account's deletion.
        'privacy-sections': [
            defineAsyncComponent(() => import('./components/AccountPrivacyItem.vue'))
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
