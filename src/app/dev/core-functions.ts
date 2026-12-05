/**
 * @module
 * What this core does, as data for the development panel (`DevelopmentPanel.vue`).
 *
 * One block per module, written for the technician who just ran the core: each line says what a
 * module gives and, when a screen shows it, which route. A new module adds a block here; a removed
 * one drops its block. The text is English on purpose: the panel is development-only and carries
 * no locale key.
 *
 * @see docs/understand/modules-adding-and-deleting.md
 */
import { staticPageRouteName } from '@/infrastructure/static-pages.ts';

/**
 * One thing a module does.
 */
export interface CoreLine {
    /** What it does, in a sentence. */
    text: string;
    /** The route that shows it, by name. Absent when the line has no screen of its own. */
    route?: string;
    /**
     * The module that owns `route`, when it is not the block's own module (a notes screen listed
     * under `locales`). Absent means the block's `shownWith ?? module`.
     */
    routeOf?: string;
    /** True when only the server does it, and tests prove it: there is nothing to open. */
    serverOnly?: true;
}

/**
 * What one module gives, under its own heading.
 */
export interface CoreBlock {
    /** The module's folder name, or `core` for the kernel, or a backend-only module. */
    module: string;
    /** The enabled module whose presence shows this block, for a backend module with no folder here. */
    shownWith?: string;
    /** The module's docs page, shown as text. Absent when none exists on this frontend. */
    docs?: string;
    /** The block's heading. */
    title: string;
    /** What the module does, in order. */
    lines: readonly CoreLine[];
}

/**
 * Every block the panel can show. The panel keeps the ones whose module this build enables;
 * `core` is always shown.
 */
export const CORE_BLOCKS: readonly CoreBlock[] = [
    {
        module: 'account',
        docs: 'docs/modules/account.md',
        title: 'Sign up, sign in, two-factor, OAuth, sessions, data export, deletion',
        lines: [
            { text: 'Sign up, with the address verified by mail', route: 'Signup' },
            { text: 'Sign in; second step; restore an account in its grace', route: 'Login' },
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
            { text: 'Mails and request budgets', serverOnly: true }
        ]
    },
    {
        module: 'access',
        shownWith: 'account',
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
    },
    {
        module: 'antibot',
        docs: 'docs/modules/antibot.md',
        title: 'Human check',
        lines: [
            {
                text: 'The challenge on sign-up, reset and repeated bad sign-ins, when a provider is set',
                route: 'Signup',
                routeOf: 'account'
            },
            { text: 'Email policy and budgets: the rows below' },
            { text: 'The check itself', serverOnly: true }
        ]
    },
    {
        module: 'users',
        docs: 'docs/modules/users.md',
        title: 'Accounts, by staff',
        lines: [
            { text: 'Search, filter, sort; delete, restore, erase', route: 'UsersList' },
            { text: 'Create, with a set-up mail', route: 'UserCreate' },
            { text: 'One account: state, picture, role, history', route: 'UsersList' },
            { text: 'Erasure across modules, phone encryption', serverOnly: true }
        ]
    },
    {
        module: 'api-keys',
        docs: 'docs/modules/api-keys.md',
        title: 'Programs',
        lines: [
            { text: 'Keys, their state, revoke', route: 'ApiKeysList' },
            {
                text: 'A revoke says what it leaves running and links to what the key did',
                route: 'ApiKeysList'
            },
            { text: 'Mint one, with a curl line to try it', route: 'ApiKeyCreate' },
            {
                text: 'A key never exceeds its maker, ends on log-out everywhere, reset or a removed authenticator; two mails',
                serverOnly: true
            }
        ]
    },
    {
        module: 'audit-logs',
        shownWith: 'observability',
        title: 'Who did what',
        lines: [
            {
                text: "The site's trail, filtered by action, person, record, key, dates",
                route: 'AuditLog'
            },
            { text: "The operator's incidents only", route: 'Admin' },
            { text: 'When staff opened my data', route: 'Profile', routeOf: 'account' },
            { text: 'Kept 180 days, then gone', serverOnly: true }
        ]
    },
    {
        module: 'notes',
        docs: 'docs/modules/notes.md',
        title: 'The module to copy',
        lines: [
            { text: 'List, search, sort', route: 'NotesList' },
            { text: 'Write a draft, with a cover', route: 'NoteCreate' },
            {
                text: "Publish, archive, unarchive; translations, public page, history: on a note's page",
                route: 'NotesList'
            },
            {
                text: 'Publishing is an event webhooks send',
                route: 'WebhookDeliveries',
                routeOf: 'webhooks'
            },
            { text: 'Erased and exported with its owner', serverOnly: true }
        ]
    },
    {
        module: 'webhooks',
        docs: 'docs/modules/webhooks.md',
        title: 'Tell other systems',
        lines: [
            { text: 'Subscriptions, on or off, sorted', route: 'WebhooksList' },
            {
                text: 'Create one; its secret is shown once, rotated, dropped',
                route: 'WebhookCreate'
            },
            {
                text: 'Every delivery, its event id, replay, and it opens the record its event is about',
                route: 'WebhookDeliveries'
            },
            {
                text: 'Signed, retried for hours; switched off after five deliveries in a row gave up, the first at least three days ago',
                serverOnly: true
            },
            { text: 'Addresses inside the network are refused', serverOnly: true }
        ]
    },
    {
        module: 'observability',
        docs: 'docs/modules/observability.md',
        title: 'Health and figures',
        lines: [
            {
                text: 'Dependencies, jobs, queues, events waiting or given up, database, memory, and the totals each module adds',
                route: 'Admin'
            },
            { text: 'The live stream', route: 'RealtimePlayground' },
            { text: 'Prometheus text, alert rules', serverOnly: true }
        ]
    },
    {
        module: 'locales',
        docs: 'docs/modules/locales.md',
        title: 'Languages',
        lines: [
            { text: 'Languages: add, edit, switch on or off, delete', route: 'LocalesList' },
            {
                text: 'Every text of the API and of this app, editable',
                route: 'LocalesDictionary'
            },
            {
                text: "Translate a record: from a note's page",
                route: 'NotesList',
                routeOf: 'notes'
            },
            { text: "Drafts are staff's until switched on", serverOnly: true }
        ]
    },
    {
        module: 'site',
        docs: 'docs/modules/site.md',
        title: 'Who runs this',
        lines: [
            {
                text: "Operator's identity, in the footer and on the Legal page",
                route: staticPageRouteName('legal')
            },
            { text: 'Privacy and cookies', route: staticPageRouteName('privacy') },
            {
                text: 'Privacy, Terms and the legal page open with a red box that says which text the operator must write'
            },
            { text: 'The API refuses to start without a name and an address', serverOnly: true }
        ]
    },
    {
        module: 'core',
        title: 'Kernel and infrastructure',
        lines: [
            {
                text: "Images: stored, stripped, thumbnails; seen on a note's cover and a picture",
                route: 'NotesList',
                routeOf: 'notes'
            },
            { text: 'Mails: the sink below' },
            {
                text: 'Outbox: events are written with the data and delivered later',
                route: 'Admin',
                routeOf: 'observability'
            },
            { text: 'Config, liveness, readiness: the links below' },
            {
                text: "Usage statistics and crash reports only after a yes; 'Privacy choices' in the footer changes it",
                route: staticPageRouteName('privacy'),
                routeOf: 'site'
            },
            {
                text: 'Upload limits, request budgets, idempotent retries, cache, security headers',
                serverOnly: true
            }
        ]
    }
];
