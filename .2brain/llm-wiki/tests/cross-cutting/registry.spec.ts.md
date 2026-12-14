---
source: tests/cross-cutting/registry.spec.ts
source_sha256: 68157d7115c7a01692ffd380e7dbe5a074ea8c603a19700f1e3bd823aa2b4c19
context_sha256: 872fa5e80f9cfa9871c7039b093ee09c44c59452890c7bc0ed00a6584aff1878
generated_at: 2026-12-14T08:41:49.108181+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/cross-cutting/registry.spec.ts

## Purpose
A cross-cutting Vitest spec that checks invariants every enabled module must satisfy. It iterates the module registry and never names a specific domain, so removing a module (e.g. `products`) leaves the file passing with one fewer module under test. It targets silent failures: navigation entries pointing at nonexistent routes, and locale dictionary keys that collide during deep-merge and render as raw keys without any error.

## Key elements
- `routeNamesOf(routes)`: recursively collects string route names from a `RouteRecordRaw[]` tree, children included.
- `moduleCases`: one `[name, module]` pair per entry of `enabledModules`, fed to `describe.each`.
- **"the enabled registry"** suite: asserts at least one module is enabled, so the sweeps are not vacuously true.
- **Per-module suite** (`module %s`), which checks that:
  - every navigation entry's `name` is a route the module declares;
  - every navigation entry has a numeric `order`;
  - every navigation entry has an `icon`;
  - every navigation entry's `section` is `undefined` (read by the shell as `main`) or one of `NAVIGATION_SECTIONS`;
  - every declared route has a string `name`.
- `CO_OWNED_NAMESPACES`: top-level dictionary namespaces that several modules may legitimately contribute to (`navigation`, `task-kind`, `task-category`, `task-link`, `audit-flag`, `figure`, `permission-subject`, `consultation`, `browser-storage`, `static-pages`).
- `localeCodes`: the deduplicated locale codes shipped by any enabled module.
- `dictionariesFor(locale)`: loads `@/locales/<locale>.json` (owner `<shared>`) plus each module's lazy locale loader, labelled by owner.
- `clashesIn(entries)`: maps each key to the owners that declare it, keeping only keys with more than one owner.
- `entriesOf(dictionary, namespace)`: lists the entries a dictionary claims inside a co-owned namespace. For `browser-storage`, items under `rows` are reported as `rows.<item>`, and the notes beside `rows` are reported by their own keys.
- **Locale suite** (`locale dictionaries — %s`), which checks that:
  - each non-co-owned top-level namespace has exactly one owner;
  - each co-owned namespace has no entry claimed twice;
  - every module that ships any locales ships this one.

## Relationships
- Imports `NAVIGATION_SECTIONS` from `src/kernel/registry.ts` as the set of valid navigation sections.
- Imports `enabledModules` from `@/modules`, the registry being swept, and the `TranslationDictionaries` type from `@/i18n`.
- Reads the shared dictionaries from `@/locales/<locale>.json`.

## Notes
- Collisions are checked rather than prevented by nesting every key under its module. The file's comment says nesting would touch every `.vue` file and every JSON, and that keys already carry a domain prefix by convention.
- Co-owned namespaces are checked one level down. Sharing the namespace is allowed; claiming the same entry is not.
- The clash assertions use `expect(clashes).toEqual({})` so the failure names the namespace and the owners.
- The last locale test skips modules with no `locales` at all, and only flags modules that ship some locales but lack this one.
- Adding a new shared namespace means adding it to `CO_OWNED_NAMESPACES`; otherwise a second owner fails the top-level check.
