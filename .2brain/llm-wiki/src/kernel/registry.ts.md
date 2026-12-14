---
source: src/kernel/registry.ts
source_sha256: 5dcea83f3fc5ff27d7316424c13d4b58029e9ca2c5893638830caa24f8011638
context_sha256: 3ab9b6c3597984153b2e85f01efb2ffbdf2e0cc93d23ce03cff76b7dc6e9f228
generated_at: 2026-12-14T08:17:00.495571+00:00
model: claude-code:claude-sonnet-5-5
---

# src/kernel/registry.ts

## Purpose
Defines the typed contract for application modules (`AppModule`) and the supporting types a module uses to declare what it contributes: routes, navigation, tours, audit and event link targets, and development-panel content. The doc comment says the registry turns the enabled-module list in `src/modules.ts` (generated from the folders) into a running application. Modules are listed explicitly rather than discovered from the filesystem, which keeps the build statically typed and tree-shakeable.

## Key elements
- `AppModule`: the central interface. `name` must match the folder name under `src/modules/`. `routes` is an array of vue-router `RouteRecordRaw`. Optional fields visible here are:
  - `navigation`
  - `auditTargets`: maps a `targetType` to a route name.
  - `auditFlags`: audit-log flags the module raises, read as `audit-flag.<flag>` in the dictionary.
  - `eventTargets`: maps an event name or family to a route name, or to `false` when the record is gone.
  - The doc comment describes a further field that feeds the Home development panel. The rest of the interface is not shown here.
- `AppNavigationSection` (`'main' | 'account' | 'admin'`) and `NAVIGATION_SECTIONS`: the chrome placements and the order the mobile drawer lists them.
- `AppNavigationEntry`: one navigation item.
  - `name` is a route name, and `label` is an i18n key.
  - Optional `plural`, `order`, `section`, `group` and `pinned` control wording and placement.
  - `badge` and `detail` are accessors returning refs, called once in the shell's setup.
  - `icon` is required and typed as a Vue `Component`.
  - It deliberately has no visibility flag. Access comes from the target route's `meta.access`.
- `AppTourStep`: one step of a guided tour. `tour`, `id`, `target` (the `data-tour` attribute value), `title`, `body` and an optional `order`.
- `AppTourDefinition`: `version` and optional `auto`, read by the shell's tour catalogue (`src/app/tours/catalogue.ts`).
- `AppDevelopmentLine` and `AppDevelopmentBlock`: the content of a module's card in the Home development panel. A line has `text`, an optional live `detail`, a `route`, a `routeOf` owner and `serverOnly`. A block has an optional `module`, a `title`, optional `docs` and its `lines`.

## Relationships
- `src/app/dev/DevelopmentPanel.vue` is the likely consumer of `AppDevelopmentBlock` and `AppDevelopmentLine`, since those types describe the Home development panel.
- `src/i18n/index.ts`: the file imports the `TranslationDictionaries` type from `@/i18n`. Labels, group headings and tour text are i18n keys.
- `scripts/audit/unused-locale-keys/scan.ts` is a graph neighbor. The shown content does not say how it relates.
- `tests/cross-cutting/registry.spec.ts` checks registry invariants. The `icon` doc comment names this spec as where a missing icon would otherwise be caught.
- Type-only imports come from `vue`, `vue-router`, `@/infrastructure/http/response-schema-map`, `@/infrastructure/locale-overrides`, `@/infrastructure/session` and `@/kernel/slots`. Their use in the interface fields beyond the portion shown is not visible.

## Notes
- Keep `AppModule` small: a field only one module fills should be handled inside that module, and a field nothing reads at runtime does not belong there.
- Navigation entries and tour steps carry no visibility rules. Visibility comes from the route's `meta.access`. A tour step whose `target` is not on screen is skipped.
- `order` values are spaced by tens, and an absent `order` sorts last.
- Entries sharing a `group` should be adjacent by `order`, because the heading is drawn above the first entry of a run.
- `pinned` is only meaningful on the `account` and `admin` sections.
- The docs mention that this mirrors the backend registry's field names (`name`, `routes`). There is no `basePath`, because vue-router records carry their own path.
