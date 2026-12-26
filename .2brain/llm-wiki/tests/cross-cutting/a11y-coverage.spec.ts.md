---
source: tests/cross-cutting/a11y-coverage.spec.ts
source_sha256: aa2d18db5fce4c45c7d4318b7735cd7e4d2689764d3fb3a9308d72fbaad2fa29
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-24T23:44:33.583070+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/cross-cutting/a11y-coverage.spec.ts

## Purpose
A Vitest spec that statically enforces accessibility-sweep coverage, route by route. It reads route files and Cypress a11y sweep files as text and fails if any declared route isn't visited by a sweep. It doesn't run axe or a browser. Its job is to catch sweeps that were never written, because a missing Cypress spec runs no assertions and reports nothing. Sweeps live in the modules that own the routes, so this spec is the only central check of what is covered.

## Key elements
- `EXEMPT`: set of route `path:` strings deliberately left unswept (redirects and containers such as `logout`, `helpdesk`, `/`, `/:locale`, the catch-alls, `/oauth/callback`). Each entry has a reason comment beside it.
- `routePathsIn(source)`: extracts every `path: '...'` literal from a route file. It also reads the shell's `(['about', 'faq', ...] as const).map((page) => ...)` list of prose pages.
- `LOCALE_PREFIX`: regex alternation built from `supportedLanguages` (imported from `@/i18n`), with each locale escaped.
- `sweptPathsIn(source)`: extracts quoted locale-prefixed paths from a sweep file and strips the locale and any query or hash.
- `routeMatcher(route)`: turns a vue-router path into a RegExp. `:param` matches one segment, a trailing `?` makes the segment optional, and `(.*)` matches anything.
- `RoutedUnit`: shape `{ name, routes, swept, hasSweep }`.
- `moduleUnit`, `routedModules`, `shell`: build routed units. Modules are directories under `src/modules` that contain a `module.ts`. A module is routed if it has a `routes.ts`, and its sweep is an `a11y.cy.ts` under the module's own `tests/e2e/` directory. The shell's routes come from its router file and its sweep from `tests/e2e/specs/a11y.cy.ts`.
- `unsweptRoutes(unit)`: returns `name: route` for each non-exempt route that no swept path matches.

Tests in `describe('accessibility coverage')`:
- The check is not vacuous: routed modules and routes are found, the shell contains `error/:status/:message?`, and `supportedLanguages` is non-empty.
- Every routed module has its own a11y sweep.
- Every route a module declares is swept.
- Every shell route is swept.
- No swept path in a module lacks a route that serves it. This catches sweeps that visit renamed or deleted paths. The shell is excluded because its catch-all serves every path.
- No module without a `routes.ts` still has an a11y sweep (orphan check).

## Relationships
The graph lists no neighbors, so this file has no tracked dependency edges. At runtime it imports `supportedLanguages` from `@/i18n`. It also reads other files from disk as text rather than importing them: the modules' route and sweep files and the shell's router and sweep. The header comment notes that the layout checks run inside the same sweeps, so this spec also guarantees their coverage.

## Notes
- Paths are resolved from `process.cwd()`, so tests must run from the repo root.
- Modules with no `routes.ts` (such as `delivery` and `payments`) are exempt by design, since they serve no page of their own.
- Matching is regex-based on source text. A route file that spells `path:` differently from the patterns above, or builds paths another way, would be misread. The non-vacuous test guards against the parser seeing nothing.
- Failure messages are lists of `module: route` or `module: /en/path`. Fix by adding the route to the module's sweep, or to `EXEMPT` with a reason.
- Adding to `EXEMPT` is a deliberate decision to leave a route unaudited.
- An empty `supportedLanguages` would make the locale alternation match any leading slash, which is why the non-vacuous test asserts on it.
- The dead-path message hardcodes `/en/` in its output.
