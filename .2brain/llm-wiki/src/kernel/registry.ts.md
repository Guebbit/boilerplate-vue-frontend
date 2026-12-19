---
source: src/kernel/registry.ts
source_sha256: 5dcea83f3fc5ff27d7316424c13d4b58029e9ca2c5893638830caa24f8011638
context_sha256: c158e4859b9bf0776634561c484599f3333674111e0286a0f5018a2310210df6
generated_at: 2026-12-19T06:10:42.353393+00:00
model: claude-code:claude-sonnet-5-5
---

# src/kernel/registry.ts

## Purpose
Defines the typed contract for a frontend module (`AppModule`) and the supporting types a module uses to declare what it contributes to the app. The module's own docblock says it turns the list of enabled modules (`src/modules.ts`, generated from the folders) into a running application. It mirrors the backend registry's idea and field names (`name`, `routes`), but uses vue-router records. Modules are listed explicitly rather than discovered from the filesystem, which keeps the list statically typed and tree-shakeable. Enabling or disabling a module is a one-line edit.

## Key elements
- **`AppModule`**: the manifest each module declares.
  - `name`: must match the folder name under `src/modules/`.
  - `routes`: `RouteRecordRaw[]`, spliced into the localised route tree.
  - `navigation?`: `AppNavigationEntry[]`.
  - `auditTargets?`: maps a `targetType` to the route name of the staff page for that record.
  - `auditFlags?`: the audit-log `metadata` flags the module raises. Each flag reads `audit-flag.<flag>` in the dictionary.
  - `eventTargets?`: maps an event name or event family to a staff page route. An exact name set to `false` means the record is gone.
  - Further fields follow, including development-panel blocks. The visible content cuts off partway through the interface.
- **`AppNavigationSection`** (`'main' | 'account' | 'admin'`) and **`NAVIGATION_SECTIONS`**: where an entry sits in the chrome, and the order the mobile drawer lists the sections.
- **`AppNavigationEntry`**: a navigation contribution.
  - Fields: `name` (route name), `label` (i18n key), `plural`, `order`, `section`, `group`, `pinned`, and a required `icon` (a Vue `Component`).
  - `badge?` and `detail?` are accessors returning refs, called once in the shell's setup.
  - It has no visibility flag. Access comes from the target route's `meta.access`.
- **`AppTourStep`**: one guided-tour step (`tour`, `id`, `target` for the `data-tour` attribute, `title`, `body`, `order`). A step whose target is not on screen is skipped.
- **`AppTourDefinition`**: `version` (bumping it re-shows the tour) and `auto` (opens after first sign-in).
- **`AppDevelopmentBlock`** and **`AppDevelopmentLine`**: the content of the development panel on Home. A line can carry a live `detail()` accessor, a `route`, a `routeOf` owner module, or `serverOnly`.

## Relationships
- The file imports types only. It takes `RouteRecordRaw` from vue-router and `Component`/`Ref` from Vue. It also imports `ResponseSchemaRoute`, `LocaleOverridesSource` and `SessionCredential` from `@/infrastructure/*`, `TranslationDictionaries` from `@/i18n`, and `SlotName`/`Slots` from `@/kernel/slots`.
- **`src/i18n/index.ts`** and **`src/modules/locales/*`** (`store.ts`, `LocaleEntries.vue`, and the `use-dictionary-aggregation` spec) are neighbors. The visible part of the file shows `TranslationDictionaries` and `LocaleOverridesSource` being imported, which fits module-contributed dictionaries. The part that declares them is not visible.
- **`src/app/dev/DevelopmentPanel.vue`** renders the development blocks and lines. A line whose `routeOf` module is not enabled is not drawn.
- **`src/modules/observability/components/AdminOverviewTab.vue`** is a neighbor. The visible content does not show how the two interact.
- **`scripts/audit/unused-locale-keys/scan.ts`** is a neighbor. The visible content does not show how it uses the registry.
- **`tests/cross-cutting/registry.spec.ts`** tests the registry. The `icon` docs name it as where a missing icon would otherwise surface.

## Notes
- Navigation `section`, `group` and `pinned` are placement only. Permission lives on the route.
- Entries sharing a `group` should be adjacent by `order`, or the group heading splits in two.
- `order` is spaced by tens so new entries can be slotted in. An absent `order` sorts last.
- The interface is meant to stay small. A field that only one module fills, or that nothing reads at runtime, does not belong in `AppModule`.
