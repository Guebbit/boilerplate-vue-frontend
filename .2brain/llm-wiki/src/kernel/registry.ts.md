---
source: src/kernel/registry.ts
source_sha256: 5dcea83f3fc5ff27d7316424c13d4b58029e9ca2c5893638830caa24f8011638
context_sha256: 59831360e80bceafa4534c1988fa55c00dca81ccbbb9daf08662a8904e3fc5f4
generated_at: 2026-12-24T23:31:23.582337+00:00
model: claude-code:claude-sonnet-5-5
---

# src/kernel/registry.ts

## Purpose
Defines the typed module registry for the frontend. Each domain module declares everything the application must do on its behalf (routes, navigation, audit hints, tours, development-panel content, and more) in one `AppModule` object. The registry turns the enabled-module list from `src/modules.ts` (generated from the folders) into a running application. It mirrors the backend registry's idea and field names (`name`, `routes`). Routes are vue-router records, and there is no `basePath`. Modules are listed explicitly rather than discovered from the filesystem, which keeps the registry statically typed and tree-shakeable. Enabling or disabling a domain is a one-line edit.

## Key elements
- `AppModule`: the interface each module declares. Fields visible in the provided portion:
  - `name`: must match the folder name under `src/modules/`.
  - `routes`: `RouteRecordRaw[]`, spliced into the localised route tree.
  - `navigation?`: `AppNavigationEntry[]`.
  - `auditTargets?`: maps a `targetType` to the route name of the staff page for that record.
  - `auditFlags?`: audit-log `metadata.<flag>` names, read from `audit-flag.<flag>` in the dictionary.
  - `eventTargets?`: maps an event family or exact event name to a staff route name, or to `false` when the record is gone.
  - Further fields, including the development-panel blocks, are declared beyond the shown portion.
- `AppNavigationSection` (`'main' | 'account' | 'admin'`) and `NAVIGATION_SECTIONS`: where an entry sits in the chrome, and the order the mobile drawer lists the sections.
- `AppNavigationEntry`: one navigation entry.
  - `name`: route name. The route's `meta.access` decides visibility.
  - `label`: i18n key.
  - `plural?`: pluralization index for the label.
  - `order?`: sort key, spaced by tens. Absent sorts last.
  - `badge?`: accessor returning a `Ref<number | undefined>`.
  - `section?`: placement. Absent means `main`.
  - `group?`: i18n key of a sub-heading.
  - `pinned?`: also worn as a button beside the account menu.
  - `detail?`: accessor returning a `Ref<string | undefined>`.
  - `icon`: required Vue `Component`.
- `AppTourStep`: one step of a guided tour (`tour`, `id`, `target` matching `data-tour`, `title`/`body` i18n keys, `order?`).
- `AppTourDefinition`: `version` (bumping it re-shows the tour) and `auto?` (opens after the first sign-in).
- `AppDevelopmentLine` and `AppDevelopmentBlock`: content for the Home page development panel. A line has `text`, an optional live `detail()`, `route`, `routeOf` and `serverOnly`. A block has an optional `module`, plus `title`, `docs` and `lines`.
- The file imports types for `TranslationDictionaries`, `LocaleOverridesSource`, `SessionCredential`, `SlotName`/`Slots` and `ResponseSchemaRoute`. These presumably back `AppModule` fields beyond the shown portion.

## Relationships
- `src/app/dev/DevelopmentPanel.vue` renders the development-panel blocks, which are the `AppDevelopmentBlock` and `AppDevelopmentLine` types.
- `src/i18n/index.ts` supplies the `TranslationDictionaries` type this file imports. `src/modules/locales/store.ts` and `src/modules/locales/views/LocaleEntries.vue` sit in the same dictionary and locale area, and `scripts/audit/unused-locale-keys/scan.ts` scans locale keys. Their exact use of the registry is not visible in the provided portion.
- `tests/cross-cutting/registry.spec.ts` tests the registry. The `icon` doc comment names it as the place a missing icon would otherwise surface.
- `docs/reference/src-app.md` and `docs/reference/src-modules.md` document the app and modules.
- `src/modules/observability/components/AdminOverviewTab.vue` and `src/modules/locales/tests/use-dictionary-aggregation.spec.ts` are graph neighbors. The shown portion doesn't show how they interact with the registry.

## Notes
- Visibility belongs to the route (`meta.access`), not to navigation entries. Entries deliberately have no visibility flag, so there is only one source of truth. `section`, `group` and `pinned` are placement only.
- `badge` and `detail` are accessors that run once inside component setup, after pinia is installed. They let the shell render a module's state without knowing its store.
- Entries with the same `group` should be adjacent by `order`. The heading is drawn above the first of a run, so a stranger between two of them would split the group.
- Tour steps carry no visibility rule. A step whose `target` isn't on screen is skipped, and a step naming an unknown tour is never reached.
- The interface is meant to stay small. A field that only one module fills, or that nothing reads at runtime, doesn't belong in `AppModule`.
