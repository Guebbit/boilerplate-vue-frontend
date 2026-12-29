---
source: src/kernel/registry.ts
source_sha256: c8636925fe75b9041fc8f9891b2f86abae07fcb6d3163a0ce75f17db9e126637
context_sha256: adfa9f4f3605ac91ff09c8fce956ddd8ad582f5f72147554b4ac8dcba542e4f3
generated_at: 2026-12-29T05:10:08.294247+00:00
model: claude-code:claude-sonnet-5-5
---

# src/kernel/registry.ts

## Purpose
Defines the typed contract for a frontend module (`AppModule`) and the supporting types a module uses to declare what it contributes to the application: routes, navigation entries, tour steps, audit and event link targets, and development-panel content. `src/modules.ts` lists the enabled modules explicitly, and this file turns that list into a running application. Modules are not discovered from the filesystem, so the list stays statically typed and tree-shakeable. The design mirrors the backend registry in its idea and in field names such as `name` and `routes`.

## Key elements
- **`AppNavigationSection`** — `'main' | 'account' | 'admin'`. It sets where an entry sits in the chrome: the app bar, the account menu, or the admin dropdown. This is placement only.
- **`NAVIGATION_SECTIONS`** — the sections in the order the mobile drawer lists them.
- **`AppNavigationEntry`** — one navigation entry:
  - `name` is the route name to link to.
  - `label` is an i18n key, and `plural` is the vue-i18n plural index.
  - `order` is a sort key shared across all contributors. Entries without one sort last.
  - `badge` is an accessor returning `Ref<number | undefined>`.
  - `section` defaults to `main`.
  - `group` is an i18n sub-heading key.
  - `pinned` also shows the entry as its own button beside the account menu. It is only meaningful on `account` and `admin` entries.
  - `detail` is an accessor returning `Ref<string | undefined>`, shown on pinned entries.
  - `icon` is a required Vue `Component`.
- **`AppTourStep`** — one step of a guided tour, with `tour`, `id`, `target` (the `data-tour` attribute value), `title`, `body` and `order`.
- **`AppTourDefinition`** — tour metadata: `version` (bumping it re-shows the tour) and `auto` (opens after the first sign-in).
- **`AppDevelopmentLine`** and **`AppDevelopmentBlock`** — content for the Home page's development panel.
  - A line has `text`, an optional live `detail()`, `route`, `routeOf` and `serverOnly`.
  - A block has an optional `module`, plus `title`, `docs` and `lines`.
- **`AppModule`** — the per-module manifest. The visible fields are:
  - `name`, which must match the folder name under `src/modules/`.
  - `routes`, an array of vue-router `RouteRecordRaw`.
  - Optional `navigation`.
  - Optional `auditTargets`, mapping a `targetType` to the route name of its staff page.
  - Optional `auditFlags`, the `metadata.<flag>` names that the audit log filters on and badges.
  - Optional `eventTargets`, mapping an event family or exact event name to a route name, or `false` when the record is gone.
  - Further fields follow in the file but are not shown here, including the development-panel blocks.
- The file imports types for `Slots`/`SlotName`, `TranslationDictionaries`, `LocaleOverridesSource`, `SessionCredential` and `ResponseSchemaRoute`. The visible portion only imports them; how they are used is not shown.

## Relationships
- **`src/i18n/index.ts`** — the registry imports the `TranslationDictionaries` type from `@/i18n`. Navigation labels, tour text and audit flags (`audit-flag.<flag>`) are i18n keys resolved there.
- **`src/app/dev/DevelopmentPanel.vue`** — this is the Home page's development panel, which consumes the `AppDevelopmentBlock`/`AppDevelopmentLine` declarations that modules contribute.
- **`tests/cross-cutting/registry.spec.ts`** — the file's comments refer to this spec as the place that checks registry entries, such as a missing icon.
- **`scripts/audit/unused-locale-keys/scan.ts`** and **`scripts/ci/check-workflows.mts`** — these are graph neighbors, and the visible portion of this file shows no direct interaction with them.

## Notes
- Navigation entries deliberately have no visibility flag. Who sees an entry is decided by the target route's `meta.access`, so there is only one copy of the access rule. `section`, `group` and `pinned` are presentation only.
- `badge` and `detail` are accessors, not values. The shell calls them once inside component setup, after pinia is installed, so they may read stores.
- Group headings are drawn above the first entry of a run, so entries with the same `group` should be adjacent by `order`.
- `icon` is required so that a missing icon is a compile error at the declaration site.
- `order` values are spaced by tens so a new entry can be slotted in without renumbering.
- The docblock says to keep `AppModule` small. A field that only one module fills, or that nothing reads at runtime, does not belong in it.
- A tour step whose `target` is not on screen is skipped, and a step naming an unknown tour is never reached.
- Audit and event targets with no enabled declaring module fall back to plain text or no link.
