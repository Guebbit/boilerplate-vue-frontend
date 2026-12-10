/**
 * Invariants every enabled module must satisfy, whichever modules those are.
 *
 * This is the shape a cross-cutting spec is allowed to take: it **iterates** the registry and
 * never **names** a domain. Delete `products` and this file keeps passing, testing one module
 * fewer — which is exactly what `docs/understand/modules.md` asks of a spec that lives outside a
 * module.
 *
 * The property is "every menu entry any module contributes points at a route that module
 * declares, and every route it declares is reachable" — not "products is in the menu and is
 * public". A hardcoded phrasing breaks when a domain is removed; this one does not.
 *
 * The failure it exists to catch is a silent one: a `navigation` entry naming a route that does
 * not exist renders a link that resolves to nothing. `vue-router` warns in the console and
 * carries on, so a human clicking around finds it and no gate does.
 */
import { describe, expect, it } from 'vitest';
import type { RouteRecordRaw } from 'vue-router';
import { enabledModules } from '@/modules';
import type { TranslationDictionaries } from '@/i18n';
import { NAVIGATION_SECTIONS } from '@/kernel/registry';

/** Every route name a record tree declares, at any depth. */
const routeNamesOf = (routes: RouteRecordRaw[]): string[] =>
    routes.flatMap((route) => [
        ...(typeof route.name === 'string' ? [route.name] : []),
        ...routeNamesOf(route.children ?? [])
    ]);

/** One `[name, module]` pair per enabled module, for `describe.each`. */
const moduleCases = enabledModules.map((appModule) => [appModule.name, appModule] as const);

describe('the enabled registry', () => {
    it('enables at least one module, so the sweeps below are not vacuously true', () => {
        expect(enabledModules.length).toBeGreaterThan(0);
    });
});

describe.each(moduleCases)('module %s', (_name, appModule) => {
    it('contributes navigation entries that point at routes it declares', () => {
        const declared = new Set(routeNamesOf(appModule.routes));

        for (const { name } of appModule.navigation ?? []) expect(declared).toContain(name);
    });

    it('gives every navigation entry an order, so it cannot silently sink to the bottom', () => {
        for (const entry of appModule.navigation ?? []) expect(entry.order).toBeTypeOf('number');
    });

    /**
     * Every place an entry renders leads with its glyph — the bar beside the label, the menus and
     * the drawer before it, a pinned entry as the glyph alone with its count. An entry without one
     * would render a blank slot where every neighbour has a picture.
     */
    it('gives every navigation entry an icon, because every surface leads with one', () => {
        for (const entry of appModule.navigation ?? []) expect(entry.icon).toBeDefined();
    });

    it('places every navigation entry in a section the shell knows how to draw', () => {
        // `undefined` is a valid answer: the shell reads it as `main`.
        for (const entry of appModule.navigation ?? [])
            expect([undefined, ...NAVIGATION_SECTIONS]).toContain(entry.section);
    });

    it('names every route it declares — the navigation and the guards address routes by name', () => {
        for (const route of appModule.routes) expect(typeof route.name).toBe('string');
    });
});

/**
 * Dictionary collisions.
 *
 * Nesting every key under its module (`products.list.page-title` rather than
 * `products-list-page.page-title`) would make a collision impossible by construction, but it
 * touches every `.vue` file and every JSON, and keys already carry a domain prefix by convention.
 * This catches the same failure at roughly none of the cost.
 *
 * The failure: dictionaries are DEEP-MERGED at boot, in registration order. If two modules declare
 * the same top-level key, the later one's entries win and the earlier one's copy vanishes. Nothing
 * throws. The page renders raw keys, and only a human reading the screen in that language notices.
 *
 * The co-owned namespaces are the deliberate exception. `navigation` takes a `label-*` slice from
 * every module; `task-kind`, `task-category` and `task-link` take one key per value of a contract
 * enum, from whichever module owns that value (the core, or the shop); `audit-flag` takes one key
 * per flag, from the module that raises it; `figure` takes one key per overview total, nested under
 * the module that adds it; `permission-subject` takes one key per permission subject, from the
 * module that owns the subject; `consultation` one per kind of record staff open, from the module
 * that declares that staff read; `browser-storage` one row text per item the privacy table lists,
 * from the module whose browser storage it is, and the notes a module adds beside them;
 * `static-pages` one entry per prose page, from the shell or the module that lists the page in its
 * own `static-pages.yaml`. That is
 * exactly why the merge has to be deep. They are checked one level lower instead: co-owning the
 * namespace is fine, claiming the same entry inside it is not.
 */
const CO_OWNED_NAMESPACES = [
    'navigation',
    'task-kind',
    'task-category',
    'task-link',
    'audit-flag',
    'figure',
    'permission-subject',
    'consultation',
    'browser-storage',
    'static-pages'
] as const;

/** Locale codes any enabled module ships, deduplicated. */
const localeCodes = [
    ...new Set(enabledModules.flatMap((appModule) => Object.keys(appModule.locales ?? {})))
];

/** Every contributor's dictionary for one locale, the shared one included, labelled by owner. */
const dictionariesFor = (
    locale: string
): Promise<{ owner: string; dictionary: TranslationDictionaries }[]> =>
    Promise.all([
        (import(`@/locales/${locale}.json`) as Promise<{ default: TranslationDictionaries }>).then(
            ({ default: dictionary }) => ({ owner: '<shared>', dictionary })
        ),
        ...enabledModules
            .filter((appModule) => appModule.locales?.[locale])
            .map((appModule) =>
                appModule.locales![locale]().then((dictionary) => ({
                    owner: appModule.name,
                    dictionary
                }))
            )
    ]);

/** key → the contributors that declare it, for anything declared more than once. */
const clashesIn = (entries: { owner: string; keys: string[] }[]): Record<string, string[]> => {
    const owners: Record<string, string[]> = {};

    for (const { owner, keys } of entries) for (const key of keys) (owners[key] ??= []).push(owner);

    return Object.fromEntries(
        Object.entries(owners).filter(([, contributors]) => contributors.length > 1)
    );
};

/**
 * The entries one dictionary claims inside a co-owned namespace. `browser-storage` is shared one
 * level further: its notes sit beside `rows`, and `rows` itself takes one entry per storage item
 * from the module that owns the item, so those are counted as `rows.<item>`.
 */
const entriesOf = (dictionary: TranslationDictionaries, namespace: string): string[] => {
    const own = (dictionary[namespace] as TranslationDictionaries | undefined) ?? {};
    if (namespace !== 'browser-storage') return Object.keys(own);

    const { rows, ...notes } = own;
    return [
        ...Object.keys(notes),
        ...Object.keys((rows as TranslationDictionaries | undefined) ?? {}).map(
            (item) => `rows.${item}`
        )
    ];
};

describe.each(localeCodes)('locale dictionaries — %s', (locale) => {
    it('gives every top-level namespace exactly one owner', () =>
        dictionariesFor(locale).then((loaded) => {
            const clashes = clashesIn(
                loaded.map(({ owner, dictionary }) => ({
                    owner,
                    keys: Object.keys(dictionary).filter(
                        (key) => !(CO_OWNED_NAMESPACES as readonly string[]).includes(key)
                    )
                }))
            );

            /**
             * Named rather than counted: the message has to say WHICH namespace and WHO, or the
             * failure is a scavenger hunt through seven JSON files.
             */
            expect(clashes).toEqual({});
        }));

    it.each(CO_OWNED_NAMESPACES)(
        'gives every %s entry exactly one owner, though the namespace is shared',
        (namespace) =>
            dictionariesFor(locale).then((loaded) => {
                const clashes = clashesIn(
                    loaded.map(({ owner, dictionary }) => ({
                        owner,
                        keys: entriesOf(dictionary, namespace)
                    }))
                );

                expect(clashes).toEqual({});
            })
    );

    it('is shipped by every module, so no domain is untranslated in this language', () => {
        const missing = enabledModules
            .filter((appModule) => appModule.locales && !appModule.locales[locale])
            .map(({ name }) => name);

        expect(missing).toEqual([]);
    });
});
