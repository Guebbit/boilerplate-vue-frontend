---
source: src/kernel/registry.ts
source_sha256: 5dcea83f3fc5ff27d7316424c13d4b58029e9ca2c5893638830caa24f8011638
context_sha256: adfa9f4f3605ac91ff09c8fce956ddd8ad582f5f72147554b4ac8dcba542e4f3
generated_at: 2026-12-19T04:32:16.730840+00:00
model: claude-code:claude-sonnet-5-5
---

# src/kernel/registry.ts

## Purpose
Defines the typed module registry for the frontend. Each domain module declares everything it needs the application to do for it in one typed object (`AppModule`). `src/modules.ts` lists the enabled modules, and this file turns that list into a running application. Modules are listed explicitly, not discovered from the filesystem. That keeps the build statically typed and tree-shakeable, and enabling or disabling a domain is a one-line edit. It mirrors the backend registry in concept and field names (`name`, `routes`), but uses vue-router records, so there is no `basePath`.

## Key elements
- `AppNavigationSection` (`'main' | 'account' | 'admin'`): where a navigation entry sits in the shell chrome.
- `NAVIGATION_SECTIONS`: all sections in the order the mobile drawer lists them.
- `AppNavigationEntry`: a navigation contribution.
  - Required fields: `name` (route name), `label` (i18n key) and `icon` (a Vue component).
  - Optional fields: `plural`, `order`, `badge`, `section`, `group`, `pinned` and `detail`.
  - `badge` and `detail` are accessors returning refs, which the shell calls once in its setup.
  - It has no visibility flag. Access comes from the target route's `meta.access`.
- `AppTourStep`: one guided-tour step, with `tour`, `id`, `target` (a `data-tour` attribute value), `title`, `body` and an optional `order`.
- `AppTourDefinition`: a tour's `version` (bumping it re-shows the tour) and an optional `auto` flag.
- `AppDevelopmentLine` and `AppDevelopmentBlock`: content for the development panel on Home. A line has `text`, an optional live `detail`, `route`, `routeOf` and `serverOnly`. A block has a `title`, `docs`, `lines` and an optional `module`.
- `AppModule`: the manifest each module declares.
  - `name` must match the folder name under `src/modules/`.
  - `routes` holds the vue-router records.
  - Optional fields: `navigation`, `auditTargets`, `auditFlags` and `eventTargets`. `eventTargets` maps an event family or exact name to a route, or to `false` when the record is gone. The visible portion also describes a field holding development-panel blocks.
- The file also imports types for response schemas, translation dictionaries, locale overrides, session credentials and slots. The visible portion does not show how they are used.

## Relationships
- `src/app/dev/DevelopmentPanel.vue`: the Home development panel draws the `AppDevelopmentBlock`/`AppDevelopmentLine` content that modules declare. Lines whose `routeOf` module is not enabled are not drawn.
- `src/i18n/index.ts`: this file imports the `TranslationDictionaries` type from it. Labels, groups, tour text and audit-flag names are i18n keys.
- `tests/cross-cutting/registry.spec.ts`: the `icon` field's docs say that a missing icon would otherwise show up as a failure in this spec. This confirms the spec checks registry entries.
- `scripts/audit/unused-locale-keys/scan.ts` and `scripts/ci/check-workflows.mts`: they are graph neighbors, but the visible portion of this file shows no interaction with them.

## Notes
- Keep `AppModule` small. A field only one module fills, or one nothing reads at runtime, does not belong in it.
- Placement fields (`section`, `group`, `pinned`) are presentation only. Permissions always come from the route.
- `order` values are spaced by tens, and entries with no `order` sort last. Entries sharing a `group` should be adjacent by `order`, or the group heading splits.
- A tour step whose `target` is not on screen is skipped, and a step naming an unknown tour is never reached.
- `pinned` only applies to menu sections (`account`/`admin`).
