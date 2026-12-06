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
        module: 'admin-key',
        docs: 'docs/modules/admin-key.md',
        title: 'The shared admin key',
        lines: [
            { text: 'Enter the key: the only way to sign in on this tier', route: 'Login' },
            { text: 'No key set, no sign-in: guarded routes answer 401', serverOnly: true }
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
            { text: 'Erased and exported with its owner', serverOnly: true }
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
                serverOnly: true
            },
            { text: 'Config, liveness, readiness: the links below' },
            {
                text: 'Upload limits, request budgets, idempotent retries, cache, security headers',
                serverOnly: true
            }
        ]
    }
];
