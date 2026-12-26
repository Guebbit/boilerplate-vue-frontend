/**
 * @module
 * The account module's route table — one array of `RouteRecordRaw`, spliced into the app router
 * by the kernel. Each entry pairs a path with an access requirement the route guard reads;
 * `Logout` is a routeless component whose `beforeRouteEnter` does the work instead of rendering,
 * and stays at its address when the server did not confirm (`unfinished-sign-out.ts`).
 */
import { staticPageRouteName } from '@/infrastructure/static-pages.ts';
import { START_LOCATION, useRouter, type RouteRecordRaw } from 'vue-router';
import { useAccountAuthStore } from './stores/auth.ts';
import { hidePageUntilNext, offerToFinishSignOut, whileSigningOut } from './unfinished-sign-out.ts';

/**
 * Every route this module contributes: the login/signup/reset/verify/delete/email-change flows,
 * the authenticated profile page and data-export download, the terms page, and the routeless
 * `Logout` entry.
 */
export default [
    {
        path: 'login',
        name: 'Login',
        meta: { access: 'guest', title: 'login-page.page-title' },
        component: () => import('./views/Login.vue')
    },
    {
        path: 'signup',
        name: 'Signup',
        meta: { access: 'guest', title: 'signup-page.page-title' },
        component: () => import('./views/Signup.vue')
    },
    {
        /**
         * Guest, like `Login`: the challenge token is the credential here, not a session, and a
         * signed-in visitor has no business on this page.
         */
        path: 'login/2fa',
        name: 'TwoFactorChallenge',
        meta: { access: 'guest', title: 'two-factor-challenge-page.page-title' },
        component: () => import('./views/TwoFactorChallenge.vue')
    },
    {
        /**
         * Guest like the 2FA step: the claim check from the sign-in is the credential, and a
         * visitor holding a live session has nothing to restore.
         */
        path: 'login/restore',
        name: 'AccountRestoreChallenge',
        meta: { access: 'guest', title: 'account-restore-challenge-page.page-title' },
        component: () => import('./views/AccountRestoreChallenge.vue')
    },
    {
        path: 'password-reset',
        name: 'PasswordResetRequest',
        meta: { access: 'guest', title: 'password-reset-request-page.page-title' },
        component: () => import('./views/PasswordResetRequest.vue')
    },
    {
        /**
         * Public like the other mailed links: the token is the credential, and the owner may open
         * it in a browser that is still signed in. A reset ends every session, this tab's too.
         */
        path: 'password-reset/confirm',
        name: 'PasswordResetConfirm',
        meta: { title: 'password-reset-confirm-page.page-title' },
        component: () => import('./views/PasswordResetConfirm.vue')
    },
    {
        /**
         * The first password of an account staff created: the same page and token as a reset, in
         * setup mode, which always asks for the Terms tick. Public for the same reason.
         */
        path: 'account-setup',
        name: 'AccountSetup',
        meta: { title: 'account-setup-page.page-title' },
        props: { mode: 'setup' },
        component: () => import('./views/PasswordResetConfirm.vue')
    },
    {
        /**
         * Public deliberately: the restore link arrives by email, and the visitor following it is
         * by definition not logged in (the deletion ended every session) — the token is the
         * credential.
         */
        path: 'account-restore',
        name: 'AccountRestore',
        meta: { title: 'account-restore-page.page-title' },
        component: () => import('./views/AccountRestore.vue')
    },
    {
        // Public for the same reason as the two confirms above: the token is the credential.
        path: 'verify-email/confirm',
        name: 'VerifyEmailConfirm',
        meta: { title: 'verify-email-confirm-page.page-title' },
        component: () => import('./views/VerifyEmailConfirm.vue')
    },
    {
        // Public, same reasoning: the emailed token proves the new address, not a live session.
        path: 'email-change/confirm',
        name: 'EmailChangeConfirm',
        meta: { title: 'email-change-confirm-page.page-title' },
        component: () => import('./views/EmailChangeConfirm.vue')
    },
    {
        /**
         * Public, same reasoning: the undo link goes to the OLD address, whose reader may have no
         * session at all (that is the point: the change was not theirs).
         */
        path: 'email-change/undo',
        name: 'EmailChangeUndo',
        meta: { title: 'email-change-undo-page.page-title' },
        component: () => import('./views/EmailChangeUndo.vue')
    },
    {
        /**
         * Public: the backend's own redirect (`router/index.ts`'s locale-less `/oauth/callback`
         * shell) lands an ANONYMOUS browser here mid-flow, before any session is confirmed.
         */
        path: 'oauth/callback',
        name: 'OAuthCallback',
        meta: { title: 'oauth.callback-page.page-title' },
        component: () => import('./views/OAuthCallback.vue')
    },
    {
        /**
         * Signed in, unlike the confirms above: the download is the account's own data, and the
         * API asks for a fresh session before sending it. The id in the path is not a credential.
         */
        path: 'account-export',
        name: 'AccountExportDownload',
        meta: { access: 'auth', title: 'account-export-page.page-title' },
        component: () => import('./views/AccountExportDownload.vue')
    },
    {
        path: 'profile',
        name: 'Profile',
        meta: { access: 'auth', title: 'profile-page.page-title' },
        component: () => import('./views/Profile.vue')
    },
    {
        // The terms of service: this module owns the version it asks a visitor to accept at sign-up.
        path: 'terms',
        name: staticPageRouteName('terms'),
        meta: { title: 'static-pages.terms.title' },
        component: () => import('./views/TermsPage.vue')
    },
    {
        path: 'logout',
        name: 'Logout',
        meta: { title: 'navigation.label-logout' },
        component: {
            /**
             * No need for a true component: log the user out, then leave.
             *
             * Returns the destination instead of calling the `next(...)` callback — the
             * callback style is deprecated in Vue Router 4 and logs a warning on every hit.
             *
             * @param to - Route being entered; only its `locale` param is used.
             * @param from - Route being left: `START_LOCATION` on a direct visit.
             * @returns A promise resolving to `Home`, or to `false` (stay, behind the window) when
             *  the call fails on a page the visitor was already on.
             */
            beforeRouteEnter: (to, from) => {
                const router = useRouter();
                const home = { name: 'Home', params: { locale: to.params.locale as string } };
                hidePageUntilNext(router);
                return whileSigningOut(useAccountAuthStore().logout())
                    .then(() => home)
                    .catch(() => {
                        // eslint-disable-next-line @typescript-eslint/no-floating-promises -- offerToFinishSignOut never rejects
                        void offerToFinishSignOut(router);
                        // A direct visit has no page to stay on, nor a layout to show the window.
                        return from === START_LOCATION ? home : false;
                    });
            }
        }
    }
] satisfies RouteRecordRaw[];
