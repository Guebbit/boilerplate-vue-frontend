---
source: src/kernel/registry.ts
source_sha256: 5dcea83f3fc5ff27d7316424c13d4b58029e9ca2c5893638830caa24f8011638
context_sha256: 59831360e80bceafa4534c1988fa55c00dca81ccbbb9daf08662a8904e3fc5f4
generated_at: 2026-12-14T10:05:01.120097+00:00
model: claude-code:claude-sonnet-5-5
---

# src/kernel/registry.ts

## Purpose
Defines the typed contract for a frontend module (`AppModule`) and the supporting types a module uses to declare what it contributes to the application: routes, navigation, tours, audit and event link targets, and development-panel content. Its docblock says `src/modules.ts` lists the enabled modules (generated from the folders), and this file turns that list into a running application. The registry deliberately uses an explicit list rather than filesystem discovery, so the build stays statically typed and tree-shakeable.

## Key elements
- `AppNavigationSection` (`'main' | 'account' | 'admin'`): where a nav entry sits in the shell chrome (app bar, account menu, admin dropdown).
- `NAVIGATION_SECTIONS`: all sections, in the order the mobile drawer lists them.
- `AppNavigationEntry`: one nav entry. Fields:
  - `name`: route name to link to.
  - `label`: i18n key, with an optional `plural` index.
  - `order`: sort key across all contributors. Absent sorts last.
  - `badge`: accessor returning a `Ref<number | undefined>`.
  - `section`: placement. Absent means `main`.
  - `group`: i18n key of a sub-heading.
  - `pinned`: lifts the entry out of its menu onto the bar.
  - `detail`: accessor returning a `Ref<string | undefined>`, shown beside a pinned entry.
  - `icon`: required Vue component.
- `AppTourStep`: one step of a guided tour. Fields: `tour`, `id`, `target` (the `data-tour` attribute value), `title`, `body` (i18n keys) and `order`.
- `AppTourDefinition`: tour metadata. `version` is bumped to re-show the tour to everyone, and `auto` opens it after the first sign-in.
- `AppDevelopmentLine` and `AppDevelopmentBlock`: content for the Home page's development panel. A line has `text`, an optional live `detail` accessor, `route`/`routeOf`, and `serverOnly`. A block has `title`, `docs`, `module` and `lines`.
- `AppModule`: everything a module declares about itself. Fields visible in the provided portion:
  - `name`: must match the folder name under `src/modules/`.
  - `routes`: vue-router `RouteRecordRaw[]`.
  - Optional fields: `navigation`, `auditTargets` (audit `targetType` to route name), `auditFlags` (read from `metadata.<flag>`, labelled `audit-flag.<flag>` in the dictionary), and `eventTargets` (event family or exact event name to route name, or `false` for a record that is gone).
  - The interface continues past the provided excerpt (it appears to include development-panel content), so more fields may exist.

## Relationships
- `src/i18n/index.ts` and `src/modules/locales/store.ts`: the file imports `TranslationDictionaries` from `@/i18n`, `LocaleOverridesSource` from `@/infrastructure/locale-overrides`, `SessionCredential`, `ResponseSchemaRoute` and `SlotName`/`Slots`. These imports suggest the full interface covers more than the part shown. Of the neighbors, only `@/i18n` is a visible import. Whether the locales store or any other neighbor consumes the registry cannot be confirmed from the excerpt.
- `src/app/dev/DevelopmentPanel.vue`: this is the Home development panel that the `AppDevelopmentBlock` and `AppDevelopmentLine` types describe.
- `tests/cross-cutting/registry.spec.ts`: the `icon` docs say a missing icon would otherwise surface as a failure in this spec.
- `docs/reference/src-app.md`, `docs/reference/src-modules.md`: reference docs for the app shell and the modules.

## Notes
- Navigation entries carry no visibility flag. Who sees an entry comes from the target route's `meta.access`. `section` and `group` are presentation only.
- `badge` and `detail` are accessors that the shell calls once during component setup, so they may reach pinia stores.
- `AppModule` is meant to stay small. A field only one module fills, or one nothing reads at runtime, does not belong in it.
- Backend parity is limited to the idea and the `name` and `routes` field names. There is no `basePath` because a vue-router record carries its own path.
