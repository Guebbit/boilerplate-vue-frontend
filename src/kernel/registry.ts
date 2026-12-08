/**
 * @module
 * The module registry.
 *
 * A module is a value, not a convention: everything it needs the application to do *for* it is
 * declared in one typed object, so "what does this domain touch" is answerable by reading one file
 * rather than grepping ten. `src/modules.ts` lists the enabled modules; this file is what turns
 * that list into a running application.
 *
 * Mirrors the backend registry on the idea and on the field names — `name`, `routes` — while staying
 * idiomatic here: routes are vue-router records rather than an express router, and there is no
 * `basePath` because a vue-router record carries its own path.
 *
 * The registry deliberately does not discover modules from the filesystem. An explicit list is the
 * honest answer to "what is in this build?", it stays statically typed and tree-shakeable, and
 * enabling or disabling a domain is a one-line edit rather than a folder move.
 */

import type { Component, Ref } from 'vue';
import type { RouteParamsRawGeneric, RouteRecordRaw } from 'vue-router';
import type { ResponseSchemaRoute } from '@/infrastructure/http/response-schema-map';
import type { TranslationDictionaries } from '@/i18n';
import type { LocaleOverridesSource } from '@/infrastructure/locale-overrides';
import type { SessionCredential } from '@/infrastructure/session';
import type { SlotName, Slots } from '@/kernel/slots';

/**
 * Where an entry lives in the shell's chrome.
 *
 * - `main`: inline in the app bar, the pages anyone would browse to.
 * - `account`: inside the signed-in visitor's own menu — their profile and what is theirs alone (their notes, say).
 * - `admin`: inside the administration dropdown.
 *
 * The mobile drawer lists every section under its own heading, so placement only decides how the
 * desktop bar folds fifteen entries into five buttons and two menus.
 */
export type AppNavigationSection = 'main' | 'account' | 'admin';

/**
 * Every section, in the order the drawer lists them.
 */
export const NAVIGATION_SECTIONS = [
    'main',
    'account',
    'admin'
] as const satisfies readonly AppNavigationSection[];

/**
 * One entry a module contributes to the main navigation.
 *
 * Deliberately carries NO visibility flag. Whether a visitor may see an entry is a property of the
 * route it points at (`meta.access`); a second copy here is a second answer, free to disagree with
 * the router's. An entry's permissions come along with its route.
 */
export interface AppNavigationEntry {
    /**
     * Route name to link to. Its `meta.access` decides who sees the entry.
     */
    name: string;

    /**
     * i18n key for the label.
     */
    label: string;

    /**
     * vue-i18n pluralization index for `label`. Some entries read naturally as one thing ("Cart")
     * and some as many ("Products"), and that is a property of the copy rather than of the route.
     */
    plural?: number;

    /**
     * Sort key across every contributor, platform included. Spaced by tens so a new entry can be
     * slotted between two existing ones without renumbering anything.
     *
     * Absent sorts last, which is the right default for a domain that has not thought about it.
     */
    order?: number;

    /**
     * A live count the entry wears — a note count is one example.
     *
     * An accessor rather than a number because the count is reactive state the module owns: the
     * shell calls this once inside its setup and renders whatever the ref holds, without ever
     * learning whose store it is reading. `undefined` or `0` renders no badge. Reaching a store
     * is fine here — the accessor runs inside component setup, after pinia is installed.
     */
    badge?: () => Ref<number | undefined>;

    /**
     * Which part of the chrome shows the entry. Absent means `main`.
     *
     * This is placement, not permission. An `account` entry is not hidden from guests because it
     * sits in the account menu — it is hidden because its route says `access: 'auth'`. Keeping the
     * two apart is what lets the drawer show a section heading only when something under it is
     * actually visible, without a second copy of the access rule.
     */
    section?: AppNavigationSection;

    /**
     * i18n key of a sub-heading this entry sits under inside its section's menu or drawer, for
     * pages that belong together ("Content": notes, locales). Entries with the same
     * `group` should be adjacent by `order`: the heading is drawn above the first of a run, so a
     * stranger between two of them would split the group in two.
     *
     * Presentation only, like `section`: it grants and hides nothing.
     */
    group?: string;

    /**
     * Also shown as its own button beside the account menu, on every width — a shortcut to the
     * user's own notes is one example: it is never behind a dropdown.
     *
     * Placement again, not permission: the entry keeps its `section` (that is where the drawer
     * lists it), it is only lifted OUT of that section's menu on desktop and worn on the bar
     * instead, with its {@link badge} and {@link detail}. Only meaningful on a menu section
     * (`account`/`admin`); a `main` entry is already on the bar.
     */
    pinned?: boolean;

    /**
     * A short live text worn beside the icon of a {@link pinned} entry — the formatted
     * count of open notes, for example. Same contract as {@link badge}: an accessor the shell calls once in its setup, and a
     * ref it renders without knowing whose store it reads. `undefined` or empty renders nothing.
     */
    detail?: () => Ref<string | undefined>;

    /**
     * The glyph the entry wears, a lucide component. The desktop bar shows `main` entries as icon
     * plus label, the menus and the drawer prefix each entry with it, and a `pinned` entry is the
     * icon with its count — so every entry needs one. Required rather than optional so a missing
     * icon is a compile error where the entry is declared, instead of a `registry.spec.ts`
     * failure discovered later. Typed as a Vue component rather than a lucide type so the kernel
     * owes the icon library nothing.
     */
    icon: Component;
}

/**
 * One step of a guided tour, contributed by whichever module owns the screen it points at.
 *
 * Carries no visibility rule, same as {@link AppNavigationEntry}: a step whose `target` is not on
 * screen is skipped when the tour starts, so a staff-only step simply never shows to a customer.
 * @see docs/understand/tours.md
 */
export interface AppTourStep {
    /**
     * Which tour this step belongs to — a key of the shell's tour catalogue. A step naming an
     * unknown tour is never reached.
     */
    tour: string;

    /**
     * Stable id of the step, unique within its tour.
     */
    id: string;

    /**
     * Value of the `data-tour="…"` attribute on the element the step points at. On a Vuetify
     * component the attribute lands on the wrapper, which is the right thing to highlight.
     */
    target: string;

    /**
     * i18n key of the step's heading.
     */
    title: string;

    /**
     * i18n key of the step's text.
     */
    body: string;

    /**
     * Sort key within the tour, spaced by tens like {@link AppNavigationEntry.order}. Absent sorts
     * last.
     */
    order?: number;
}

/**
 * What a notice's wording needs from the reader, handed in by whoever renders it.
 */
export interface NoticeContext {
    /**
     * Languages to try for a record's name, best first: the reader's, then the site's main one.
     */
    preferred: readonly string[];
    /**
     * The translate function; a notice's code is usually its own dictionary key.
     */
    translate: (key: string, named?: Record<string, unknown>) => string;
    /**
     * How a date reads in the sentence.
     */
    formatDate: (iso: string) => string;
    /**
     * How a plain `YYYY-MM-DD` site day reads in the sentence: a promised date, which no zone moves.
     */
    formatDay: (day: string) => string;
}

/**
 * Where a notice links, as one of two shapes. The reader resolves either only when this build
 * ships the screen and the reader may open it.
 */
export type NoticeTarget =
    | {
          /**
           * The route name a sibling or this module owns.
           */
          route: string;
          /**
           * The route's own path params, e.g. `{ id }`.
           */
          params?: RouteParamsRawGeneric;
      }
    | {
          /**
           * An app path the server named (`tasks/t1?tab=open`), query included, kept as a string:
           * a `{ path }` location object drops the query on resolve.
           */
          path: string;
      };

/**
 * What the kernel knows of a stored notification: its code. The module that owns the code types
 * the rest (`AppNotice<TNotice>`), so the kernel carries no notification vocabulary.
 */
export interface StoredNotice {
    /** The notification code, which `AppModule.notices` is keyed by. */
    code: string;
}

/**
 * How one notification code is worded and where it links. Declared with method syntax on purpose:
 * an entry narrows `notice` to its own code's variant, which method bivariance allows.
 *
 * @template TNotice - The stored row the owning module types; the kernel only needs its code.
 */
export interface AppNotice<TNotice extends StoredNotice = StoredNotice> {
    /**
     * The sentence the reader sees.
     *
     * @param notice - The stored row, of this entry's code.
     * @param context - Language, translate function and date spelling.
     */
    describe(notice: TNotice, context: NoticeContext): string;
    /**
     * The screen the notice is about. Omitted for a notice that points nowhere.
     *
     * @param notice - The stored row, of this entry's code.
     */
    target?(notice: TNotice): NoticeTarget | undefined;
}

/**
 * One thing a module does, as the Home page's development panel lists it.
 */
export interface AppDevelopmentLine {
    /** What it does, in a sentence. */
    text: string;
    /** The route that shows it, by name. Absent when the line has no screen of its own. */
    route?: string;
    /**
     * The module that owns `route`, when it is not the block's own module (a notes screen listed
     * under the kernel's block). A line whose owner is not enabled is not drawn.
     */
    routeOf?: string;
    /** True when only the server does it, and tests prove it: there is nothing to open. */
    serverOnly?: true;
}

/**
 * What one module gives, under its own heading in the development panel.
 */
export interface AppDevelopmentBlock {
    /**
     * The backend module the card describes, shown as its subtitle and its `data-module`, when
     * the card is not the declaring module's own (a backend module with no folder here).
     */
    module?: string;
    /** The block's heading. */
    title: string;
    /** The module's docs page, shown as text. Absent when none exists on this frontend. */
    docs?: string;
    /** What the module does, in order. */
    lines: readonly AppDevelopmentLine[];
}

/**
 * Everything a module declares about itself.
 *
 * Keep this interface small. A field that only one module ever fills does not belong here — that
 * module should do the thing itself, behind its own barrel. A field nothing reads at runtime is a
 * comment with extra syntax: what a module depends on is its `import` statements, how it relates to
 * a sibling is prose in the docblock above the manifest, and which subdomain it sits in is context a
 * reader gets from that same prose rather than a classification nothing checks. See
 * `docs/understand/strategic-ddd.md` §2 and §4 for why those belong in prose rather than in fields.
 */
export interface AppModule {
    /**
     * Registry identity. Must match the folder name under `src/modules/`.
     */
    name: string;

    /**
     * The domain's route records, spliced into the localised route tree.
     */
    routes: RouteRecordRaw[];

    /**
     * Main-navigation entries this domain contributes. Optional: a module with no menu presence
     * (`account` contributes only Profile, for example) simply omits it.
     */
    navigation?: AppNavigationEntry[];

    /**
     * The notification codes this domain owns, by code: how each reads and where it links. A code
     * no module declares reads as a generic notification and links nowhere.
     */
    notices?: Record<string, AppNotice>;

    /**
     * The staff page for each kind of record a task can link to: the task link type
     * (`user`) and the route name of the page that shows it (`UserTarget`, taking `{ id }`).
     * Declared by the module that owns the record, so `tasks` links it without knowing it.
     * A type no enabled module declares shows as plain text.
     */
    recordRoutes?: Record<string, string>;

    /**
     * The staff page for each kind of record an audit row can be about: the row's `targetType`
     * (`note`) and the route name of the page that shows it (`NoteTarget`, taking `{ id }`).
     * Declared by the module that owns the record, so the audit log links it without knowing it.
     * A type no enabled module declares shows as plain text.
     */
    auditTargets?: Record<string, string>;

    /**
     * The audit-log flags this module's entries carry (`metadata.<flag>` is `true`), by the
     * contract's flag name. Declared by the module that raises the flag, so the audit log offers
     * the filter and badges the rows without naming one: a build without that module has no flag
     * filter. Each flag reads `audit-flag.<flag>` in the dictionary.
     */
    auditFlags?: readonly string[];

    /**
     * The staff page of the record a parked outbox event was about, by the event name's first
     * segment (`note` for `note.published`) or by the exact event name, which wins over its family.
     * Declared by the module that owns the event family, so the bell and the webhook log link it
     * without knowing it.
     * An exact name declared `false` says its record is gone: no page, not a guess
     * (`user.erased`). A family no enabled module declares links nowhere.
     */
    eventTargets?: Record<string, string | false>;

    /**
     * What this domain gives, as the blocks the development panel on Home draws for it: each line
     * says what it does and, when a screen shows it, which route. Usually one block; several when
     * the domain fronts backend modules with no folder here. Declared here so the panel's own
     * text is the same on every tier, and a removed module takes its blocks with it.
     */
    devBlocks?: readonly AppDevelopmentBlock[];

    /**
     * Guided-tour steps this domain contributes, for screens it owns. Optional: most modules have
     * none.
     */
    tours?: AppTourStep[];

    /**
     * Components this domain contributes to slots another module owns. The owner declares the slot's name:
     * `kernel/slots.ts` for the shell's, its own `module.ts` for the rest.
     * Contributed here, not imported by the owner, so the owning view never learns who fills it.
     */
    slots?: Slots;

    /**
     * `resourceKey` prefixes the shell's corner activity indicator answers to for this domain —
     * `'account'` matches `account-profile`, `account-auth`, …. Opt-in: a module that omits it never
     * lights the indicator, which is the right default for one whose requests are background noise
     * (the observability stream) rather than something the visitor asked for.
     *
     * Declared here so a new module's stores show activity without anyone editing the layout.
     */
    loadingKeys?: string[];

    /**
     * Lazy loader for the response-envelope schemas of the endpoints this domain calls, keyed by
     * method + path pattern. Contributed here rather than held in one shared table so that a
     * domain's contract validation arrives and leaves with its folder.
     *
     * A loader, not the rows themselves: each one imports its `<module>/response-schemas.ts`, which pulls
     * in `@api/schemas` — invoking it is what triggers that ~350 KB chunk to download, so
     * it stays unopened until `loadResponseSchemas` decides validation is actually running.
     */
    responseSchemas?: () => Promise<ResponseSchemaRoute[]>;

    /**
     * This domain's translation dictionaries, one lazy loader per locale code.
     *
     * Kept as loaders rather than imported objects so each dictionary stays its own chunk: a
     * visitor downloads one language, for the enabled domains only.
     */
    locales?: Record<string, () => Promise<TranslationDictionaries>>;

    /**
     * The two reads of the runtime translation overrides (`GET /locales`, `GET /locales/{locale}/messages`).
     * At most one module declares it: with none, the app renders from its bundled languages and
     * asks nothing.
     */
    localeOverrides?: LocaleOverridesSource;

    /**
     * How a session is proved: the bearer header, the refresh on a 401, the restore after a reload,
     * the idle clock. At most one module declares it (`account`): with none, the app is a guest
     * everywhere and sends no credential.
     */
    session?: SessionCredential;

    /**
     * Boot work this domain owns, run once after the app is mounted (a module loads its settings
     * here). Fire-and-forget: it must never throw, and the app does not wait for it.
     */
    setup?: () => void;
}

/**
 * Unwraps a locale JSON's default export, for the `locales` loaders above.
 *
 * Only the unwrap is shared. The `import()` specifier stays a literal at every call site
 * because Vite resolves it statically — a computed path would resolve to nothing and take
 * the dictionary with it.
 *
 * @param module - The resolved JSON module namespace.
 * @returns Its default export, the dictionary itself.
 */
export const dictionary = ({
    default: value
}: {
    default: TranslationDictionaries;
}): TranslationDictionaries => value;

/**
 * Strip a leading/trailing slash, so `'notes'` and `'/notes/'` compare equal.
 *
 * @param path - one route record's own `path`, not yet joined to its ancestors'.
 */
const normalisedSegment = (path: string): string => path.replaceAll(/^\/+|\/+$/g, '');

/**
 * Every named route's identity — its name, and its full path joined from its ancestors' — at any
 * depth. No route record in this repo nests `children` today, but a future one that does must not
 * sneak a name or a path past {@link assertUniqueRoutes} by nesting it.
 *
 * @param routes - a route record tree
 * @param parentPath - the already-normalised path of every ancestor, joined
 */
const routeIdentitiesOf = (
    routes: RouteRecordRaw[],
    parentPath = ''
): { name: string; path: string }[] =>
    routes.flatMap((route) => {
        const path = [parentPath, normalisedSegment(route.path)].filter(Boolean).join('/');
        return [
            ...(typeof route.name === 'string' ? [{ name: route.name, path }] : []),
            ...routeIdentitiesOf(route.children ?? [], path)
        ];
    });

/**
 * Refuses two routes sharing a name or a normalised path.
 *
 * vue-router keeps only the later route of a duplicate name and warns to the console rather than
 * failing — easy to miss until the earlier one's link silently stops navigating. Mirrors the
 * backend's `uniqueEntries`: a boot-time throw beats a page that renders wrong.
 *
 * @param routes - every route record this build assembles — the shell's own plus every enabled
 *  module's, so a module cannot collide with either a sibling or the shell itself.
 * @throws {Error} naming the first duplicate name or path found.
 */
export const assertUniqueRoutes = (routes: RouteRecordRaw[]): void => {
    const seenNames = new Set<string>();
    const seenPaths = new Set<string>();

    for (const { name, path } of routeIdentitiesOf(routes)) {
        if (seenNames.has(name)) throw new Error(`Two routes declare the same name: "${name}".`);
        seenNames.add(name);

        if (seenPaths.has(path)) throw new Error(`Two routes declare the same path: "${path}".`);
        seenPaths.add(path);
    }
};

/**
 * Collect every enabled module's route records.
 *
 * An unknown or cyclic module coupling, and a stray reach into a sibling's internals, fail on
 * `npm run lint` without help from this function: `no-restricted-imports` in `eslint.config.ts`
 * enforces which sibling a module may reach at all. That is the enforceable half of a module's
 * couplings, and it is enforced there rather than declared here — see
 * `docs/understand/strategic-ddd.md` §2.
 *
 * What IS enforced here is {@link assertUniqueRoutes} across every module's own routes: two
 * modules picking the same name or path is not an import a lint rule can see.
 *
 * @param appModules - the enabled module list
 * @throws {Error} when two modules declare the same route name or normalised path.
 */
export const collectModuleRoutes = (appModules: AppModule[]): RouteRecordRaw[] => {
    const routes = appModules.flatMap((appModule) => appModule.routes);
    assertUniqueRoutes(routes);
    return routes;
};

/**
 * Collect every enabled module's navigation entries, in `order`.
 *
 * Callers concatenate their own entries — the app shell owns Home, which belongs to
 * no domain — and sort the whole list once, so a platform entry and a module entry can interleave.
 * That is why this returns entries rather than rendered items, and why it does not sort on its own.
 *
 * Filtering by permission is NOT done here: it needs a resolved route and a visitor, both of which
 * live in the component. See `AppNavigation.vue`.
 *
 * @param appModules - the enabled module list
 */
export const collectModuleNavigation = (appModules: AppModule[]): AppNavigationEntry[] =>
    appModules.flatMap((appModule) => appModule.navigation ?? []);

/**
 * Collect every enabled module's guided-tour steps, all tours together.
 *
 * @param appModules - the enabled module list
 */
export const collectModuleTours = (appModules: AppModule[]): AppTourStep[] =>
    appModules.flatMap((appModule) => appModule.tours ?? []);

/**
 * Merge every enabled module's notices, by code.
 *
 * @param appModules - the enabled module list
 * @throws {Error} when two modules declare the same code: one would silently shadow the other.
 */
export const collectModuleNotices = (appModules: AppModule[]): Record<string, AppNotice> => {
    const merged: Record<string, AppNotice> = {};
    for (const appModule of appModules)
        for (const [code, notice] of Object.entries(appModule.notices ?? {})) {
            if (code in merged)
                throw new Error(`Notice code "${code}" is declared by more than one module.`);
            merged[code] = notice;
        }
    return merged;
};

/**
 * Merge one per-module map of keys to route names, refusing a key two modules both declare.
 *
 * @param appModules - the enabled module list
 * @param declared - reads the map a module declares, if any
 * @param label - what the key is, for the error ("Record link type")
 * @throws {Error} when two modules declare the same key: one would silently shadow the other.
 */
const mergeDeclared = <TValue>(
    appModules: AppModule[],
    declared: (appModule: AppModule) => Record<string, TValue> | undefined,
    label: string
): Record<string, TValue> => {
    const merged: Record<string, TValue> = {};
    for (const appModule of appModules)
        for (const [key, value] of Object.entries(declared(appModule) ?? {})) {
            if (key in merged)
                throw new Error(`${label} "${key}" is declared by more than one module.`);
            merged[key] = value;
        }
    return merged;
};

/**
 * Merge every enabled module's record routes, by task link type.
 *
 * @param appModules - the enabled module list
 * @throws {Error} when two modules declare the same link type: one would silently shadow the other.
 */
export const collectModuleRecordRoutes = (appModules: AppModule[]): Record<string, string> =>
    mergeDeclared(appModules, (appModule) => appModule.recordRoutes, 'Record link type');

/**
 * Merge every enabled module's audit targets, by the audit row's target type.
 *
 * @param appModules - the enabled module list
 * @throws {Error} when two modules declare the same target type.
 */
export const collectModuleAuditTargets = (appModules: AppModule[]): Record<string, string> =>
    mergeDeclared(appModules, (appModule) => appModule.auditTargets, 'Audit target type');

/**
 * Collect every enabled module's audit flags, in module order.
 *
 * @param appModules - the enabled module list
 * @throws {Error} when two modules declare the same flag: the filter would offer it twice.
 */
export const collectModuleAuditFlags = (appModules: AppModule[]): string[] => {
    const flags: string[] = [];
    for (const flag of appModules.flatMap((appModule) => appModule.auditFlags ?? [])) {
        if (flags.includes(flag))
            throw new Error(`Audit flag "${flag}" is declared by more than one module.`);
        flags.push(flag);
    }
    return flags;
};

/**
 * Merge every enabled module's event targets, by event family or exact event name.
 *
 * @param appModules - the enabled module list
 * @throws {Error} when two modules declare the same family or event name.
 */
export const collectModuleEventTargets = (
    appModules: AppModule[]
): Record<string, string | false> =>
    mergeDeclared(appModules, (appModule) => appModule.eventTargets, 'Event target');

/**
 * Sort navigation entries by `order`, entries without one going last.
 *
 * Kept next to the collector rather than inlined at the call site so that platform entries and
 * module entries are ranked by exactly the same rule.
 *
 * @param entries - navigation entries from any contributor
 */
export const sortNavigation = (entries: AppNavigationEntry[]): AppNavigationEntry[] =>
    // `toSorted` spares the caller's array; MAX_SAFE_INTEGER makes "absent sorts last" fall out.
    entries.toSorted(
        ({ order: a }, { order: b }) =>
            (a ?? Number.MAX_SAFE_INTEGER) - (b ?? Number.MAX_SAFE_INTEGER)
    );

/**
 * Rank navigation entries by `order`, then bucket them by section.
 *
 * Every section is present in the result, empty or not, so a consumer can index it without a
 * guard. Sorting happens once, before the split, so the relative order of two entries is the
 * same whichever section they land in.
 *
 * @param entries - navigation entries from any contributor
 */
export const groupNavigation = (
    entries: AppNavigationEntry[]
): Record<AppNavigationSection, AppNavigationEntry[]> => {
    const groups: Record<AppNavigationSection, AppNavigationEntry[]> = {
        main: [],
        account: [],
        admin: []
    };
    for (const entry of sortNavigation(entries)) groups[entry.section ?? 'main'].push(entry);
    return groups;
};

/**
 * Collect every enabled module's response-schema loader, for `loadResponseSchemas`.
 *
 * Returns the loaders themselves, uninvoked — collecting them imports no schema and downloads no
 * chunk; only calling one does (see {@link AppModule.responseSchemas}). Order does not matter:
 * every pattern is anchored at both ends, so at most one row can match a given method and
 * pathname.
 *
 * @param appModules - the enabled module list
 */
export const collectModuleResponseSchemas = (
    appModules: AppModule[]
): (() => Promise<ResponseSchemaRoute[]>)[] =>
    appModules
        .map((appModule) => appModule.responseSchemas)
        .filter((loader): loader is () => Promise<ResponseSchemaRoute[]> => loader !== undefined);

/**
 * Merge every enabled module's slot contributions, per slot, in module order.
 *
 * @param appModules - the enabled module list
 */
export const collectModuleSlots = (appModules: AppModule[]): Slots => {
    const merged: Slots = {};
    for (const appModule of appModules)
        for (const [name, components] of Object.entries(appModule.slots ?? {}))
            // `Object.entries` widens the key to `string`; every key of a `Slots` is a `SlotName`.
            merged[name as SlotName] = [...(merged[name as SlotName] ?? []), ...components];
    return merged;
};

/**
 * Runs every enabled module's boot work ({@link AppModule.setup}), once each. A module that is not
 * in the list is never called: deleting a module folder removes its boot work with it.
 *
 * @param appModules - the enabled module list
 */
export const runModuleSetups = (appModules: AppModule[]): void => {
    for (const appModule of appModules) appModule.setup?.();
};

/**
 * Collect every enabled module's loading-indicator prefixes, flat.
 *
 * @param appModules - the enabled module list
 */
export const collectModuleLoadingKeys = (appModules: AppModule[]): string[] =>
    appModules.flatMap((appModule) => appModule.loadingKeys ?? []);

/**
 * Group every enabled module's dictionary loaders by locale code, for
 * `registerLocaleContributors`.
 *
 * A module that ships only some of the app's languages simply appears under those keys — the
 * shared dictionary still answers for the rest, and a missing key renders as itself rather than
 * breaking the page.
 *
 * @param appModules - the enabled module list
 */
export const collectModuleLocales = (
    appModules: AppModule[]
): Record<string, (() => Promise<TranslationDictionaries>)[]> => {
    const byLocale: Record<string, (() => Promise<TranslationDictionaries>)[]> = {};

    // Invert the nesting: manifests are module-then-locale, i18n wants locale-then-module.
    for (const appModule of appModules)
        for (const [locale, load] of Object.entries(appModule.locales ?? {}))
            (byLocale[locale] ??= []).push(load);

    return byLocale;
};

/**
 * The one module's runtime-override source, if any module declares it.
 *
 * @param appModules - the enabled module list
 * @returns The declared source, or `undefined` when no module reads the overrides.
 * @throws {Error} when two modules declare one: the app cannot read two sources.
 */
export const collectModuleLocaleOverrides = (
    appModules: AppModule[]
): LocaleOverridesSource | undefined => {
    const sources = appModules.flatMap(({ localeOverrides }) =>
        localeOverrides ? [localeOverrides] : []
    );
    if (sources.length > 1)
        throw new Error('Locale overrides are declared by more than one module.');
    return sources[0];
};

/**
 * The one module's session credential, if any module declares it.
 *
 * @param appModules - the enabled module list
 * @returns The declared credential, or `undefined` when no module proves a session.
 * @throws {Error} when two modules declare one: the shell can consult only one.
 */
export const collectModuleSession = (appModules: AppModule[]): SessionCredential | undefined => {
    const credentials = appModules.flatMap(({ session }) => (session ? [session] : []));
    if (credentials.length > 1)
        throw new Error('A session credential is declared by more than one module.');
    return credentials[0];
};
