---
source: tests/cross-cutting/a11y-coverage.spec.ts
source_sha256: 1d238486d14aae7be3c59e8af0df6e11a761bb48d9ac034a1042a4e4c5c95760
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-15T05:24:00.943266+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/cross-cutting/a11y-coverage.spec.ts

## Purpose
A Vitest spec that statically checks accessibility sweep coverage, route by route. Each module owns its own Cypress a11y sweep, so there is no central list of covered routes. This spec reads source files and fails if a route has no sweep, so a new page can't be merged without one. It does not run axe. Cypress does the actual auditing. The spec catches sweeps that were never written, since a missing spec reports nothing.

## Key elements
- **`EXEMPT`**: a set of route `path:` strings that no sweep needs to visit. These are redirects or containers: `logout`, `helpdesk`, `/`, `/:locale`, the two catch-alls, and `/oauth/callback`. Each entry has a comment giving its reason.
- **`routePathsIn(source)`**: extracts every `path: '...'` literal from a route file. It also reads the `(['about', 'faq', ...] as const).map((page) => ...)` list the shell uses to declare its prose pages.
- **`LOCALE_PREFIX`**: a regex alternation built from `supportedLanguages` (imported from `@/i18n`), with each locale escaped.
- **`sweptPathsIn(source)`**: collects the locale-prefixed quoted paths a sweep visits. It strips the locale prefix and any query or hash, so `/en/users/create` becomes `users/create`.
- **`routeMatcher(route)`**: turns a vue-router path into a `RegExp`. `:param` matches one segment, a trailing `?` makes it optional, `(.*)` matches anything, and an empty route matches `/`.
- **`RoutedUnit`, `moduleUnit`, `routedModules`, `shell`**: model each place that declares routes together with its sweep.
  - A module counts if `src/modules/<name>/module.ts` exists. It is a routed module if it also has `routes.ts`. Its sweep is the `a11y.cy.ts` file under its own `tests/e2e/` directory.
  - The shell uses `src/app/router/index.ts` and `tests/e2e/specs/a11y.cy.ts`.
- **`unsweptRoutes(unit)`**: returns `unit: route` for every non-exempt route that no swept path matches.
- **Tests** (`describe('accessibility coverage')`):
  - The parser is not vacuous: routed modules and routes exist, the shell has `error/:status/:message?`, and `supportedLanguages` is non-empty.
  - Every routed module has its own a11y sweep.
  - Every module route is swept.
  - Every shell route is swept.
  - No swept path lacks a serving route, which catches renamed or deleted routes. The shell is excluded because its catch-all serves every path.
  - No module without `routes.ts` still has an a11y sweep.

## Relationships
The graph lists no neighbors. The spec has no tracked dependency on other files in the graph. At test time it reads source files by path, and it imports `supportedLanguages` from `@/i18n`.

## Notes
- Paths are resolved from `process.cwd()`, so tests must run from the repo root.
- Modules with no `routes.ts` (e.g. `delivery`, `payments`) are deliberately exempt because they serve no page of their own.
- Detection is regex-based. It depends on routes being written as `path: '...'` string literals, or in the shell's `.map((page)` pattern. Sweeps are detected only through quoted, locale-prefixed path strings.
- Adding to `EXEMPT` means choosing to leave a route unaudited, so give a reason with each entry.
- The dead-path check builds its failure messages with a hardcoded `/en/` prefix.
- An empty `supportedLanguages` would make the locale alternation match any leading slash. This is why the non-vacuity test asserts it is non-empty.
