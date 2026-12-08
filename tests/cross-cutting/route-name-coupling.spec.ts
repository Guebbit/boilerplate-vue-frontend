/**
 * A route name is a dependency channel `dependsOn` cannot see.
 *
 * `eslint.config.ts`'s boundary rules stop a module `import`-ing a sibling it has no coupling
 * for — but `router.push({ name: 'UserTarget' })` is a plain string, invisible to that check.
 * `vue-router` throws on an unresolved name, so a module naming a sibling's route without either
 * a declared `dependsOn` coupling or a `router.hasRoute` guard is one deleted module away from
 * throwing at runtime — `cart`'s empty state or `wishlist`'s own page, for a `products` this
 * build no longer ships.
 *
 * This reads SOURCE TEXT rather than a mounted app, the same reasoning as `registry.spec.ts`'s
 * dictionary sweep: the failure is a string literal, not something a compiler or a router
 * instance can check on its own. Permissive by construction — a name that happens to collide with
 * something OTHER than a route reference is excluded by intersecting against the real route-name
 * set below, and a guard is recognised by text (`hasRoute(` / `linkIfRouted(` / `localizedLinkIfRouted(` naming the same
 * literal) rather than by fully evaluating the call.
 */
import { globSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import type { RouteRecordRaw } from 'vue-router';
import { enabledModules } from '@/modules';
import { moduleDependsOn } from '../../scripts/module-manifest';
import { staticPageRouteName } from '@/infrastructure/static-pages.ts';

/** Every route name a record tree declares, at any depth — mirrors `registry.spec.ts`'s own. */
const routeNamesOf = (routes: RouteRecordRaw[]): string[] =>
    routes.flatMap((route) => [
        ...(typeof route.name === 'string' ? [route.name] : []),
        ...routeNamesOf(route.children ?? [])
    ]);

/** The shell's own routes — named nowhere in any module's `routes.ts`. */
const SHELL_ROUTE_NAMES = [
    'Home',
    'Error',
    staticPageRouteName('about'),
    staticPageRouteName('faq')
];

/** module name -> the route names IT declares. */
const ownRouteNames = new Map(
    enabledModules.map((appModule) => [appModule.name, new Set(routeNamesOf(appModule.routes))])
);

/** Every route name that resolves ANYWHERE in this build — the set a literal must land in to be
 *  worth checking at all; a component's own `name: 'FooPage'` never does. */
const everyRouteName = new Set([
    ...SHELL_ROUTE_NAMES,
    ...[...ownRouteNames.values()].flatMap((names) => [...names])
]);

/**
 * The route names one module may reference without a `hasRoute` guard: its own, the shell's, and
 * whatever `dependsOn` declares it may reach — a coupling already reviewed and visible, so a
 * missing route there is a deployment choice made with the risk understood.
 *
 * @param moduleName - the reaching module.
 */
const allowedRouteNamesOf = (moduleName: string): Set<string> => {
    const reaches = moduleDependsOn[moduleName] ?? [];
    return new Set([
        ...(ownRouteNames.get(moduleName) ?? []),
        ...SHELL_ROUTE_NAMES,
        ...reaches.flatMap((sibling) => [...(ownRouteNames.get(sibling) ?? [])])
    ]);
};

/** Every `.vue`/`.ts` file below `directory`, recursively, specs excluded. */
const listFiles = (directory: string): string[] =>
    globSync(`${directory}/**/*.{ts,vue}`).filter((file) => !file.includes('/tests/'));

/**
 * Whether `source` guards `name` before using it — a `router.hasRoute('Name')` check, or the
 * `linkIfRouted` helper (or its localized form) that wraps one, naming the SAME literal.
 *
 * @param source - one file's full text.
 * @param name - the route name a reference in it named.
 */
const isGuarded = (source: string, name: string): boolean => {
    const quoted = `['"]${name}['"]`;
    return (
        new RegExp(String.raw`hasRoute\(\s*${quoted}`).test(source) ||
        new RegExp(String.raw`[lL]inkIfRouted\([^)]*${quoted}`).test(source)
    );
};

/**
 * Whether a file declares notices, i.e. imports `AppNotice` or `NoticeTarget` from the registry.
 *
 * @param source - one file's full text.
 */
const declaresNotices = (source: string): boolean =>
    /import\s+type\s*\{[^}]*\b(?:AppNotice|NoticeTarget)\b[^}]*\}\s*from\s*["']@\/kernel\/registry/.test(
        source
    );

/**
 * The text a route-name sweep reads. Three declarations are not references to guard, because the
 * reader guards them by construction:
 * - In a file that declares notices, `route: 'Name'` (`AppNotice.target`, the inbox store's
 *   `targetOf`, the bell, then `useNotificationLink` through `linkIfRouted`).
 * - A manifest's `recordRoutes`, `auditTargets` or `eventTargets` map `{ type: 'Name' }` (the task
 *   page, the audit link and the bell, each through `linkIfRouted`).
 * - A manifest's `devBlocks`: the development panel draws a line only when its route's owner is
 *   enabled and `router.hasRoute` says yes.
 * Any OTHER mention of the name in the file stays visible.
 *
 * @param source - one file's full text.
 */
const sweptText = (source: string): string =>
    (declaresNotices(source) ? source.replaceAll(/\broute:\s*["']\w+["']/g, '') : source)
        .replaceAll(/\b(?:recordRoutes|auditTargets|eventTargets):\s*\{[^}]*\}/g, '')
        .replaceAll(/\bdevBlocks:\s*import\.meta\.env\.DEV[\s\S]*?:\s*undefined,/g, '');

/**
 * Every SINGLE/DOUBLE-quoted string literal in `source` naming a REAL route, deduplicated.
 *
 * Not narrowed to `name: 'X'` — {@link linkIfRouted}'s own callers pass the name as a plain
 * positional argument, with no `name:` key anywhere in the CALLING file, so a narrower pattern
 * would go blind on exactly the guarded call sites this sweep most needs to still see. A route
 * name is distinctive PascalCase text, and {@link everyRouteName} is what keeps an unrelated
 * quoted string (a CSS class, a translation key) from ever being one — the intersection is most
 * of the safety margin; backtick-quoted text is excluded entirely, since that is this very
 * codebase's OWN convention for `code formatting` a route name inside a comment's prose, not a
 * real location.
 */
const routeNameReferencesIn = (source: string): string[] => [
    ...new Set(
        [...sweptText(source).matchAll(/["']([A-Z]\w*)["']/gi)]
            .map(([, name]) => name)
            .filter((name) => everyRouteName.has(name))
    )
];

/**
 * The route names `source` references that are not `allowed` and not guarded.
 *
 * @param source - one file's full text.
 * @param allowed - the route names the file's module may name freely.
 */
const unguardedIn = (source: string, allowed: Set<string>): string[] =>
    routeNameReferencesIn(source).filter((name) => !allowed.has(name) && !isGuarded(source, name));

describe('a module names only its own, the shell’s, or a dependsOn sibling’s route', () => {
    it('finds modules to check', () => {
        // A canary: an empty sweep must mean "no modules exist", not "the sweep broke".
        expect(enabledModules.length).toBeGreaterThan(0);
    });

    it('actually finds cross-module route-name references to check at all', () => {
        /**
         * A second canary, same reasoning as `module-coupling.spec.ts`'s own: this could pass
         * vacuously forever if the regex, the file listing, or the route-name set ever broke.
         */
        let totalReferences = 0;
        for (const appModule of enabledModules) {
            const allowed = allowedRouteNamesOf(appModule.name);
            for (const file of listFiles(`src/modules/${appModule.name}`))
                totalReferences += routeNameReferencesIn(readFileSync(file, 'utf8')).filter(
                    (name) => !allowed.has(name)
                ).length;
        }

        expect(totalReferences).toBeGreaterThan(0);
    });

    it('guards every undeclared cross-module route-name reference with hasRoute', () => {
        const violations = enabledModules.flatMap((appModule) => {
            const allowed = allowedRouteNamesOf(appModule.name);

            return listFiles(`src/modules/${appModule.name}`).flatMap((file) => {
                const source = readFileSync(file, 'utf8');
                return unguardedIn(source, allowed).map(
                    (name) => `${file}: names '${name}', undeclared and unguarded`
                );
            });
        });

        expect(violations).toEqual([]);
    });
});

describe('a notice target is guarded by construction', () => {
    const noticeImport = "import type { NoticeTarget } from '@/kernel/registry';\n";
    const none = new Set<string>();

    it('lets a notice file name a route as its target', () => {
        expect(unguardedIn(`${noticeImport}const t = { route: 'UserTarget' };`, none)).toEqual([]);
    });

    it('refuses `route:` in a file that declares no notices', () => {
        expect(unguardedIn("const t = { route: 'UserTarget' };", none)).toEqual(['UserTarget']);
    });

    it('still refuses an unguarded `name:` for the same route in a notice file', () => {
        const source = `${noticeImport}const t = { route: 'UserTarget' };\nrouter.push({ name: 'UserTarget' });`;

        expect(unguardedIn(source, none)).toEqual(['UserTarget']);
    });
});
