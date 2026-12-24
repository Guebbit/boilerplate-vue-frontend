---
source: tests/cross-cutting/a11y-coverage.spec.ts
source_sha256: aa2d18db5fce4c45c7d4318b7735cd7e4d2689764d3fb3a9308d72fbaad2fa29
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-24T23:22:26.689004+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/cross-cutting/a11y-coverage.spec.ts

## Purpose
A Vitest spec that structurally checks accessibility coverage. It reads source files, not a browser. Each route declared in a module's route file, or in the shell router, must be matched by a path that the corresponding Cypress a11y sweep visits. The sweeps live in the modules that own the routes. This spec is the central assertion that fails when a page has no sweep. It catches routes whose sweep was never written, because Cypress can't report a spec that doesn't exist.

## Key elements
- `EXEMPT` – set of route `path:` strings that are redirects or containers and need no sweep (`logout`, `helpdesk`, `/`, `/:locale`, the catch-alls, `/oauth/callback`). Each has a reason comment beside it.
- `routePathsIn(source)` – extracts every `path: '...'` literal from a route file. It also reads the shell's `(['about', 'faq', ...] as const).map((page) => ...)` list as routes.
- `LOCALE_PREFIX` – regex alternation built from `supportedLanguages` (imported from `@/i18n`), with each locale escaped.
- `sweptPathsIn(source)` – extracts quoted locale-prefixed paths from a sweep file. It strips the locale and any query or hash, so `/en/users/create` becomes `users/create`.
- `routeMatcher(route)` – turns a vue-router path into a `RegExp`. `:id` matches one segment, a trailing `?` makes the segment optional, and `(.*)` matches anything. An empty route matches `/`.
- `RoutedUnit` – interface with `name`, `routes`, `swept` and `hasSweep`.
- `moduleUnit`, `routedModules`, `shell` – build routed units. Modules are directories under `src/modules` that contain `module.ts`. Of those, `routedModules` keeps the ones with a `routes.ts`. Each module's sweep is an `a11y.cy.ts` under its own `tests/e2e/` directory. The shell uses `src/app/router/index.ts` and `tests/e2e/specs/a11y.cy.ts`.
- `unsweptRoutes(unit)` – lists non-exempt routes that no swept path matches, formatted as `name: route`.
- Tests in `describe('accessibility coverage')`:
  - Non-vacuity guard: routed modules and routes exist, the shell contains `error/:status/:message?`, and `supportedLanguages` is non-empty.
  - Every routed module has its own a11y sweep.
  - Every module route is swept.
  - Every shell route is swept.
  - No swept path in a module goes unserved by that module's routes. The shell is excluded because its catch-all serves every path.
  - No module without a `routes.ts` has an orphaned a11y sweep.

## Relationships
The graph shows no neighbors. The only declared import is `supportedLanguages` from `@/i18n`, which drives the locale prefix used to read sweep paths. Everything else is read as plain text from disk at runtime, not imported.

## Notes
- Paths resolve from `process.cwd()`, so tests must run from the repo root.
- Modules with no route file (such as `delivery` and `payments`) are deliberately exempt. They serve no page of their own.
- Adding to `EXEMPT` means choosing to leave a route unaudited, so record the reason beside the entry.
- The header notes that the layout checks run inside the same sweeps, so this coverage guarantee applies to them too.
- The route and sweep parsing is regex-based. Respelling routes in a way the regexes can't read would hide them, and the non-vacuity test partly guards against this.
- A missing file reads as an empty string (`readSource`).
- An empty `supportedLanguages` would make the locale alternation match any leading slash, which is why the non-vacuity test checks it.
