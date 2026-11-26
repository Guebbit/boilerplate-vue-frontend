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
import routes from './routes';

/**
 * The visitor's own account: login, signup, profile, password reset and account deletion.
 *
 * Reaches into `users` for the field rules, not the screens — every form validates against
 * `usersSchema`/`usersPasswordSchema` from the users barrel, so "what makes a valid username" is
 * answered once for the person editing their own record and for the admin editing someone else's.
 *
 * The session itself is not in here: the token lives in `infrastructure/session`, because
 * `infrastructure/http` has to read it on every request and the router guards have to read
 * `isAuth` and the caller's rules before any domain code runs. This module owns the user's
 * editable record.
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
