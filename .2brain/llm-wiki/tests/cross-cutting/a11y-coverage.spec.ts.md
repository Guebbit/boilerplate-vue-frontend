---
source: tests/cross-cutting/a11y-coverage.spec.ts
generated_at: 2026-12-14T08:37:53.599008+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/cross-cutting/a11y-coverage.spec.ts

## Purpose
A Vitest spec that statically checks accessibility-sweep coverage. It reads source files and asserts that every route the app declares is visited by a Cypress `a11y.cy.ts` sweep owned by the same module (or by the shell). Sweeps live with the modules that own the routes, so this spec is the single enforcement point: a new page with no sweep fails the test. It does not run axe itself. Its job is to catch sweeps that were never written, because a missing Cypress spec reports nothing.

## Key elements
- `EXEMPT`: set of route `path:` strings that are redirects or containers (`logout`, `helpdesk`, `/`, `/:locale`, the catch-alls, `/oauth/callback`). Each has a comment giving the reason. Adding to it means deliberately leaving a route unaudited.
- `routePathsIn(source)`: extracts every `path: '...'` literal from a route file. It also reads the `(['about', 'faq', ...] as const).map((page) => ...)` list used for the shell's prose pages.
- `LOCALE_PREFIX`: alternation built from `supportedLanguages` (imported from `@/i18n`), used to recognise locale-prefixed paths in sweeps.
- `sweptPathsIn(source)`: extracts the quoted locale-prefixed paths a sweep visits, with the locale and any query or hash removed.
- `routeMatcher(route)`: converts a vue-router path into a `RegExp`. `:param` matches one segment, `:param?` is optional, and `(.*)` matches anything.
- `RoutedUnit`, `moduleUnit`, `routedModules`, `shell`: describe each module with a `routes.ts`, plus the shell router, as routes, swept paths, and a `hasSweep` flag.
- `unsweptRoutes(unit)`: returns `unit: route` strings for non-exempt routes that no swept path matches.
- Test cases:
  - Non-vacuity guard: some routes are parsed, the shell contains `error/:status/:message?`, and `supportedLanguages` is non-empty.
  - Every routed module has an `a11y.cy.ts`.
  - Every module route is swept.
  - Every shell route is swept.
  - No swept path is served by no route. This check covers modules only, since the shell's catch-all serves everything.
  - No orphaned sweep exists in a module that has no `routes.ts`.

## Relationships
No graph neighbors are listed, so no dependency-graph links to other files are recorded. At runtime the spec reads project files from disk (module directories under `src/modules`, the shell router, and the Cypress sweeps) and imports `supportedLanguages` from `@/i18n`. It runs no code from those files; it only parses their text.

## Notes
- A module counts as a module only if it has a `module.ts`. Modules without `routes.ts` (e.g. `delivery`, `payments`) are intentionally exempt.
- Matching is route by route, not file by file. A sweep that visits only a list and a create form does not cover `:id` or `:id/edit`.
- The parsing is regex-based. A refactor that respells route declarations could make the parser miss routes, which is why the non-vacuity test exists.
- The dead-path check builds its failure message with a hardcoded `/en/` prefix.
- Failure messages are lists (`module: path`) so the offending routes are named directly.
- The header notes that the layout checks documented in `docs/build/layout-sweep.md` run inside the same sweeps, so this coverage guarantee applies to them too.
