---
source: tests/unit/kernel/registry.spec.ts
source_sha256: 2325ecf887afa41168c0bed72dd047d90304c164b3c7f4ed2a29232cd27ea15e
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-14T09:12:41.671899+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/kernel/registry.spec.ts

## Purpose
Vitest unit tests for `@/kernel/registry`, the module that decides what "this build" contains by aggregating per-module contributions (routes, navigation, tours, audit config, etc.). The tests enforce that misconfiguration fails loudly at startup with the offending name or path in the error, rather than surfacing later as a blank page. A header comment says the file mirrors a test file in the paired backend boilerplate (same cases and field names, different runtime).

## Key elements
- **Test helpers**
  - `makeRoute(name)`: builds a `RouteRecordRaw` using the name as both path and name.
  - `makeModule(name)`: builds an `AppModule` with one route named after it.
  - `withNav(name, navigation)`: same, plus navigation entries.
  - `STUB_ICON`: placeholder for the required `AppNavigationEntry.icon`.
  - `tourStep(tour, id)`: throwaway tour step.
- **`collectModuleRoutes`**: concatenates routes across modules and throws on a duplicate route name.
- **`assertUniqueRoutes`**: throws `Two routes declare the same name: "…"` for clashing names, even with different paths. It throws `Two routes declare the same path: "…"` for clashing paths after normalisation (`cart` vs `/cart/`). Nested routes are checked by full path against ancestors and siblings (e.g. `account/profile`).
- **`collectModuleNavigation`**: concatenates entries, skips modules with none, and returns `[]` for no modules.
- **`sortNavigation`**: orders by `order`, puts entries with no `order` last, and does not mutate its input.
- **`groupNavigation`**: buckets entries into `main` (default), `account` and `admin`, sorted by `order` within each section. All three sections are always present, even when empty. It does not mutate its input.
- **`collectModuleLoadingKeys`**: flattens `loadingKeys` prefixes from modules that opt in.
- **`collectModuleTours`**: concatenates tour steps in module order.
- **`collectModuleTourDefinitions`**: merges `tourDefinitions` by id and throws `Tour "…" is declared by more than one module.` on a duplicate.
- **`collectModuleAuditTargets`**: merges `auditTargets` by target type and throws `Audit target type "…" is declared by more than one module.` on a duplicate.
- **`collectModuleAuditFlags`**: collects `auditFlags` in module order, returns `[]` when none are declared, and throws `Audit flag "…" is declared by more than one module.` on a duplicate.

The file also imports `collectModuleEventTargets`, `collectModuleLocaleOverrides`, `collectModuleSession` and `SessionCredential`. Their tests fall outside the visible portion.

## Relationships
- Imports the functions and the `AppModule` / `AppNavigationEntry` types from `@/kernel/registry`, the sole module under test.
- Imports the `SessionCredential` type from `@/infrastructure/session` and `RouteRecordRaw` from `vue-router`.
- No graph neighbors are listed.

## Notes
- Error message strings are asserted verbatim, so changing the wording in the registry breaks these tests.
- The duplicate-name test reuses `'cart'` as both name and path. The comment explains that vue-router would otherwise silently keep only the later route.
- A comment in the empty-modules navigation test describes the "event-portal end state", where every domain is deleted and the shell still renders its own menu.
