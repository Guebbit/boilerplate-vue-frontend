---
source: tests/unit/kernel/registry.spec.ts
source_sha256: 2325ecf887afa41168c0bed72dd047d90304c164b3c7f4ed2a29232cd27ea15e
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-14T12:28:11.066197+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/kernel/registry.spec.ts

## Purpose
Vitest unit tests for the module registry in `@/kernel/registry`. The registry decides what a given build contains. These tests check that misconfiguration fails loudly, with the offending name or path in the error message, instead of starting up and rendering a blank page later. A comment in the file says it mirrors a test file in the paired backend boilerplate, with the same cases and field names but a different runtime.

## Key elements
- **Test helpers**
  - `makeRoute(name)` builds a `RouteRecordRaw` whose path and name are both `name`.
  - `makeModule(name)` builds an `AppModule` with one route.
  - `withNav(name, navigation)` builds a module with one route plus navigation entries.
  - `STUB_ICON` is a placeholder for the required `icon` field.
  - `tourStep(tour, id)` builds a tour step with throwaway copy.
- **`collectModuleRoutes`**
  - Concatenates routes from the modules in order.
  - Throws `Two routes declare the same name: "cart".` on duplicate names.
- **`assertUniqueRoutes`**
  - Passes when names and paths are unique.
  - Rejects duplicate names even when paths differ.
  - Rejects duplicate normalised paths even when names differ. `/cart/` clashes with `cart`.
  - Checks nested routes by full path against ancestors and siblings. The error names `account/profile`.
- **`collectModuleNavigation`**
  - Concatenates entries across modules.
  - Skips modules that contribute none.
  - Returns `[]` for no modules.
- **`sortNavigation`**
  - Sorts by `order`, with entries that have no `order` last.
  - Does not mutate its input.
- **`groupNavigation`**
  - Buckets entries by `section`. Entries with no section go to `main`.
  - Always returns `main`, `account` and `admin`, even when empty.
  - Sorts within each section.
  - Does not mutate its input.
- **`collectModuleLoadingKeys`** flattens the `loadingKeys` prefixes of modules that opt in.
- **`collectModuleTours`** concatenates tour steps from modules that have them. It returns `[]` for no modules.
- **`collectModuleTourDefinitions`**
  - Merges `tourDefinitions` by id.
  - Throws `Tour "checkout" is declared by more than one module.` on a duplicate.
- **`collectModuleAuditTargets`**
  - Merges `auditTargets` by target type.
  - Throws `Audit target type "user" is declared by more than one module.` on a duplicate.
- **`collectModuleAuditFlags`**
  - Collects `auditFlags` in module order.
  - Returns `[]` when no module declares any.
  - Throws `Audit flag "ownOrder" is declared by more than one module.` on a duplicate.
- The imports also include `collectModuleEventTargets`, `collectModuleLocaleOverrides`, `collectModuleSession`, and the `SessionCredential` type. The visible part of the file doesn't show tests for them.

## Relationships
- Imports the collectors, `assertUniqueRoutes`, the navigation helpers, and the `AppModule` and `AppNavigationEntry` types from `@/kernel/registry`. That is the module under test.
- Imports the `SessionCredential` type from `@/infrastructure/session`.
- Uses `RouteRecordRaw` from `vue-router` for route fixtures.
- The wiki graph lists no neighbors.

## Notes
- A duplicate-path error reports the route's path (`"cart"`), not its name.
- The "same name" test in `collectModuleRoutes` reuses one string as both name and path. The comment there says the bug is that vue-router would silently keep only the later route.
- Navigation and grouping tests check that inputs are not mutated.
- An empty module list is a valid build. A comment calls it the "event-portal end state", where the shell still renders its own menu.
