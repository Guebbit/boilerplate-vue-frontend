---
source: tests/cross-cutting/registry.spec.ts
source_sha256: 68157d7115c7a01692ffd380e7dbe5a074ea8c603a19700f1e3bd823aa2b4c19
context_sha256: 872fa5e80f9cfa9871c7039b093ee09c44c59452890c7bc0ed00a6584aff1878
generated_at: 2026-12-14T11:40:37.266164+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/cross-cutting/registry.spec.ts

## Purpose
A Vitest spec that checks invariants every enabled module must satisfy. It iterates `enabledModules` and never names a specific domain, so removing a module (e.g. `products`) just means one fewer module is tested. It catches silent failures: navigation entries that point at non-existent routes, and translation keys that collide when dictionaries are deep-merged at boot.

## Key elements
- `routeNamesOf(routes)` – recursively collects every string route name in a `RouteRecordRaw[]` tree, including children.
- `moduleCases` – `[name, module]` pairs built from `enabledModules`, fed to `describe.each`.
- **"the enabled registry"** – sanity test that at least one module is enabled, so the sweeps are not vacuously true.
- **Per-module checks** (`describe.each(moduleCases)`):
  - Every `navigation` entry's `name` is a route the module declares.
  - Every navigation entry has a numeric `order`.
  - Every navigation entry has an `icon`.
  - Every entry's `section` is `undefined` (read by the shell as `main`) or one of `NAVIGATION_SECTIONS`.
  - Every declared route has a string `name`.
- `CO_OWNED_NAMESPACES` – the deliberate exceptions to single ownership: `navigation`, `task-kind`, `task-category`, `task-link`, `audit-flag`, `figure`, `permission-subject`, `consultation`, `browser-storage`, `static-pages`. Several modules contribute to each, so they are checked one level down.
- `localeCodes` – deduplicated locale codes shipped by any enabled module.
- `dictionariesFor(locale)` – loads the shared `@/locales/<locale>.json` (owner `<shared>`) plus each module's lazy `locales[locale]()` dictionary, labelled by owner.
- `clashesIn(entries)` – maps each key to its owners and keeps only keys declared more than once.
- `entriesOf(dictionary, namespace)` – lists the entries a dictionary claims in a namespace. For `browser-storage`, notes are listed as-is and `rows` items as `rows.<item>`.
- **Per-locale checks** (`describe.each(localeCodes)`):
  - Every top-level namespace outside `CO_OWNED_NAMESPACES` has exactly one owner.
  - Every entry inside each co-owned namespace has exactly one owner.
  - Every module that ships any locales ships this one.

## Relationships
- Imports `NAVIGATION_SECTIONS` from `src/kernel/registry.ts` to validate navigation `section` values.
- Imports `enabledModules` from `@/modules`, and the `TranslationDictionaries` type from `@/i18n`.
- Imports `RouteRecordRaw` from `vue-router` as a type.

## Notes
- Clash assertions are `expect(clashes).toEqual({})`, so a failure names the key and the owners involved.
- Dictionaries are deep-merged in registration order, so a duplicate key makes the later one win and the earlier copy disappear without any error. The page then shows raw keys.
- Adding a new shared namespace means adding it to `CO_OWNED_NAMESPACES`. Otherwise two modules contributing to it fail the top-level ownership test.
- The locale completeness check only looks at modules that already declare some `locales`. A module with no `locales` at all is not flagged.
- The header comment points to `docs/understand/modules.md` for the rule that specs outside a module must not name a domain.
