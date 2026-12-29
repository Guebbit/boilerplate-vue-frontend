---
source: src/kernel/registry.ts
source_sha256: c8636925fe75b9041fc8f9891b2f86abae07fcb6d3163a0ce75f17db9e126637
context_sha256: d047ba3a27252f60e384c1203ccfb09fbda310a0918fd3cfa9b6a45d1eaf0e7f
generated_at: 2026-12-29T05:54:58.455502+00:00
model: claude-code:claude-sonnet-5-5
---

# src/kernel/registry.ts

## Purpose
Defines the module registry's type contract. A module is declared as one typed object (`AppModule`) listing everything the application should do on its behalf: routes, navigation entries, audit and event link targets, tour steps, and development-panel blocks. The enabled modules are listed explicitly in `src/modules.ts`, which is generated from the folders. The registry deliberately does not discover modules from the filesystem. The explicit list keeps the build statically typed and tree-shakeable, and it makes enabling or disabling a domain a one-line edit. It mirrors the backend registry's field names (`name`, `routes`), but routes are vue-router records and there is no `basePath`.

## Key elements
- `AppModule`: the main interface.
  - `name` must match the folder name under `src/modules/`.
  - `routes` is a `RouteRecordRaw[]` spliced into the localised route tree.
  - Optional `navigation` is a list of `AppNavigationEntry`.
  - Optional `auditTargets` maps an audit row's `targetType` to the route name of the staff page for that record. A type no enabled module declares shows as plain text.
  - Optional `auditFlags` lists the `metadata.<flag>` flags the module's audit entries carry. Each flag reads `audit-flag.<flag>` in the dictionary.
  - Optional `eventTargets` maps an outbox event name, or its first segment, to a staff route. An exact name wins over its family, and `false` means the record is gone, so there is no link.
  - Further fields exist (the development blocks are among them), but this page's source excerpt cuts off before the rest of the interface.
- `AppNavigationEntry`: a navigation contribution.
  - `name` is the route name to link to.
  - `label` is an i18n key.
  - `icon` is required, so a missing icon is a compile error.
  - Optional fields: `plural`, `order`, `section`, `group`, `pinned`, and the reactive accessors `badge` and `detail`.
  - It has no visibility flag. Visibility comes from the target route's `meta.access`.
- `AppNavigationSection` (`'main' | 'account' | 'admin'`) and `NAVIGATION_SECTIONS`: the placement sections and the order the mobile drawer lists them.
- `AppTourStep`: one guided-tour step with `tour`, `id`, `target` (matches a `data-tour` attribute), `title`, `body` (i18n keys) and `order`.
- `AppTourDefinition`: a tour's `version` and an optional `auto` flag. Bumping `version` shows the tour again to everyone. The shell's `app/tours/catalogue.ts` reads it.
- `AppDevelopmentBlock` and `AppDevelopmentLine`: the data the Home development panel draws. A block has `title`, `docs`, `lines` and an optional `module`. A line has `text`, an optional live `detail()`, `route`, `routeOf` and `serverOnly`.

## Relationships
- `src/modules.ts`, which is not in the graph list, supplies the enabled modules that this file's types describe.
- `src/app/dev/DevelopmentPanel.vue` is a likely consumer of the development block and line shapes. Its shell role is only described in the comments, so treat that as unconfirmed.
- `src/i18n/index.ts` and `src/modules/locales/store.ts` sit next to the registry through the `TranslationDictionaries` and `LocaleOverridesSource` types it imports. Their code is not visible in this excerpt.
- `src/modules/observability/components/AdminOverviewTab.vue`, `scripts/audit/unused-locale-keys/scan.ts` and `src/modules/locales/tests/use-dictionary-aggregation.spec.ts` are graph neighbours, but their use of the registry is not visible in this excerpt.
- `tests/cross-cutting/registry.spec.ts` tests the registry. A comment here mentions it catching icon problems, but required `icon` now makes a missing icon a compile error instead.
- This file imports types from `@/infrastructure/http/response-schema-map`, `@/infrastructure/session`, `@/infrastructure/locale-overrides`, `@/i18n` and `@/kernel/slots`. Other imports are `vue` and `vue-router` types.

## Notes
- The interface is meant to stay small. A field only one module fills, or one nothing reads at runtime, does not belong in it. Dependencies between modules are expressed as `import`s and prose, not as fields.
- Placement is not permission. `section`, `group` and `pinned` only change presentation, and access always comes from the route.
- `badge` and `detail` are accessors called once inside component setup, after pinia is installed, so they can reach stores.
- `order` values are spaced by tens, and entries without one sort last.
- Entries with the same `group` should be adjacent by `order`. Otherwise the group heading is drawn twice.
- A tour step whose `target` is not on screen is skipped, and a step naming an unknown tour is never reached.
