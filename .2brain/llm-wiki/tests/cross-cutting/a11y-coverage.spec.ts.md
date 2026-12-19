---
source: tests/cross-cutting/a11y-coverage.spec.ts
generated_at: 2026-12-19T06:25:33.684594+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/cross-cutting/a11y-coverage.spec.ts

## Purpose
A Vitest spec that statically checks accessibility sweep coverage route by route. It reads source files and does not run axe or a browser. Each module owns its own Cypress a11y sweep. This spec makes a missing or incomplete sweep fail the build, so a new page without one can't be merged.

## Key elements
- **`EXEMPT`**: a set of route `path:` strings that are redirects or containers, not pages. Examples are `logout`, `helpdesk`, `/`, `/:locale`, the catch-alls and `/oauth/callback`. Each has a comment giving the reason.
- **`routePathsIn(source)`**: extracts every `path: '...'` literal from a route file. It also reads the `(['about', 'faq', ...] as const).map((page) => ...)` list used for the shell's prose pages.
- **`LOCALE_PREFIX`**: a regex alternation built from `supportedLanguages` (imported from `@/i18n`), with the entries escaped.
- **`sweptPathsIn(source)`**: finds quoted locale-prefixed paths in a sweep file. It strips the locale prefix and any query or hash.
- **`routeMatcher(route)`**: turns a vue-router path into a `RegExp`. `:param` matches one segment, a trailing `?` makes the segment optional, and `(.*)` matches anything. An empty route (Home) is matched as `/`.
- **`RoutedUnit`, `moduleUnit`, `routedModules`, `shell`**: the units under test. A module is a directory under `src/modules` that has a `module.ts`. It counts as routed if it also has a `routes.ts`. The shell unit uses the shell router and the shell's own sweep.
- **`unsweptRoutes(unit)`**: returns `"unit: route"` for every non-exempt route that no swept path matches.
- **Test cases:**
  - Not vacuous: routed modules and routes exist, the shell contains `error/:status/:message?`, and `supportedLanguages` is non-empty.
  - Every routed module has its own a11y sweep.
  - Every module route is swept.
  - Every shell route is swept.
  - No swept path lacks a serving route, which catches renamed or deleted routes. The shell is excluded because its catch-all serves every path.
  - No a11y sweep remains in a module that has no `routes.ts`.

## Relationships
The file has no dependency-graph neighbors. Its only code import is `supportedLanguages` from `@/i18n`. At run time it reads source files from disk rather than importing them: each module's `module.ts`, `routes.ts` and `tests/e2e/a11y.cy.ts` under `src/modules`, the shell router at `src/app/router/index.ts`, and the shell sweep at `tests/e2e/specs/a11y.cy.ts`. The file header says the layout checks (documented in `docs/build/layout-sweep.md`) run inside the same sweeps, so they inherit this coverage guarantee.

## Notes
- Modules without `routes.ts` (such as `delivery` and `payments`) are exempt by design, because they serve no page of their own.
- Adding to `EXEMPT` means deliberately leaving a route unaudited. Spell the entry exactly as the `path:` appears and document the reason beside it.
- Detection is regex-based. A route declared in a form the regexes don't read, other than the known `.map` page list, goes unseen. The non-vacuous test guards against this only in part.
- Sweeps are assumed to visit paths as quoted strings that start with a locale prefix. A path built any other way is not counted as swept.
- The dead-path check builds its message as `/en/<path>`, whatever locale the sweep actually used.
- Tests run from the repo root, because `ROOT` is `process.cwd()`.
