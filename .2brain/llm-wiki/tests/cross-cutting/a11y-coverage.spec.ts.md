---
source: tests/cross-cutting/a11y-coverage.spec.ts
generated_at: 2026-12-14T11:35:37.694434+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/cross-cutting/a11y-coverage.spec.ts

## Purpose
A Vitest spec that checks accessibility sweep coverage structurally, route by route. It reads source files rather than running axe, which is Cypress' job. It fails when a routed module has no a11y sweep, when a declared route isn't visited by its sweep, or when a sweep visits a path no route serves. Sweeps stay in the modules that own the routes, and this spec is the single place that enforces coverage across them.

## Key elements
- `ROOT`, `MODULES_ROOT`, `SHELL_ROUTER`, `SHELL_SWEEP`: paths resolved from `process.cwd()`. The shell router is `src/app/router/index.ts` and its sweep is `tests/e2e/specs/a11y.cy.ts`.
- `EXEMPT`: a set of route `path:` strings that are redirects or containers, not pages (`logout`, `helpdesk`, `/`, `/:locale`, both catch-alls, `/oauth/callback`). Each entry has a comment giving the reason.
- `routePathsIn(source)`: extracts every `path: '...'` literal from a route file. It also reads the `(['about', 'faq', ...] as const).map((page) => ...)` list used for the shell's prose pages.
- `LOCALE_PREFIX`: a regex alternation built from `supportedLanguages` (imported from `@/i18n`), with each locale escaped.
- `sweptPathsIn(source)`: finds quoted locale-prefixed paths in a sweep file. It strips the locale prefix and any query or hash, so `/en/users/create` becomes `users/create`.
- `routeMatcher(route)`: turns a vue-router path into a RegExp. `:id` matches one segment, a trailing `?` makes a segment optional, and `(.*)` matches anything. An empty route (Home) matches `/`.
- `readSource(file)`: returns the file's text, or `''` if it doesn't exist.
- `RoutedUnit`: an interface with `name`, `routes`, `swept` and `hasSweep`.
- `modules`: the directories in `src/modules` that contain a `module.ts`.
- `moduleUnit(name)`: builds a `RoutedUnit` from the module's `routes.ts` and its `tests/e2e/a11y.cy.ts` sweep, both inside that module's directory.
- `routedModules`: the modules that have a `routes.ts`.
- `shell`: the shell as a `RoutedUnit`.
- `unsweptRoutes(unit)`: lists `name: route` for routes that aren't exempt and aren't matched by any swept path.

The `describe('accessibility coverage')` block has six tests:
1. The checks aren't vacuous. Some modules have routes, the shell includes `error/:status/:message?`, and `supportedLanguages` isn't empty.
2. Every routed module has its own a11y sweep.
3. Every route a module declares is swept.
4. Every shell route is swept.
5. No swept path is unserved by a route. This applies to modules only; the shell is excluded because its catch-all serves every path.
6. No module without a `routes.ts` still has an a11y sweep.

## Relationships
The graph lists no neighbors, so the spec has no tracked dependencies. At runtime it:
- Imports `supportedLanguages` from `@/i18n`.
- Reads the filesystem under `src/modules`, plus the shell router and shell sweep named above.

## Notes
- Modules without a routes file (such as `delivery` and `payments`) are exempt on purpose, because they serve no page of their own.
- Adding to `EXEMPT` means choosing to leave a route unaudited. Spell the entry exactly as the `path:` in the route file, and put the reason beside it.
- Detection is regex-based. Routes must appear as `path: '...'` literals, or in the shell's `.map((page)` list shape. A route declared in some other way would be missed, and the non-vacuity test only partly guards against that.
- Sweeps are recognised only through quoted strings that start with a supported locale. Dead-path failures are reported as `/en/<path>`, whichever locale the sweep used.
- Failures list `module: route` strings, so the output says which route to add to a sweep or to `EXEMPT`.
- The header says the layout checks (described in a build doc) run inside the same sweeps, so a route no sweep visits also gets no layout checks.
