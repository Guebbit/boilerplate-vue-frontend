---
source: src/modules/observability/tests/audit-log-view.spec.ts
generated_at: 2026-12-19T06:21:18.598446+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/observability/tests/audit-log-view.spec.ts

## Purpose
Vitest spec for the `AuditLog.vue` page. It checks one thing: the page reads `target` from its own query string and passes it directly to `AdminAuditTab`. This means a "History" link (from `UserTarget.vue`) and the plain `/audit` nav entry both land on the same page, scoped correctly. `AdminAuditTab` is stubbed here, and its own fetching is tested in `admin-audit-tab.spec.ts`.

## Key elements
- `router`: a memory-history router with a `/:locale` parent route (`RouterView`). Its children come from `collectModuleRoutes(enabledModules)`, so the real module routes are used.
- `mountAuditLog()`: mounts `AuditLog` with the router, Vuetify and i18n plugins. `AdminAuditTab` is stubbed with `true`.
- `beforeEach`: calls `loadLocale('en')`.
- Test "with no target query param": navigates to `/en/audit`. It expects `AdminAuditTab` to get `endpoint === 'tenant'` and the `target` prop to satisfy `toBeUndefined()`, which means the site's whole trail.
- Test "with a target query param": navigates to `/en/audit?target=o1`. It expects `AdminAuditTab`'s `target` prop to be `'o1'`.

## Relationships
- `src/modules/observability/views/AuditLog.vue`: the component under test. It is imported as `../views/AuditLog.vue` and mounted by `mountAuditLog()`.
- `src/modules/observability/components/AdminAuditTab.vue`: stubbed in the mount and used with `getComponent` to inspect the props `AuditLog` passes to it.
- `tests/support/unit/wire-modules.ts`: `wireModulesIntoCore()` is called at module load, before the router is built. This registers the modules with the core.
- It also uses the app's real `i18n`/`loadLocale`, the `vuetify` plugin, `collectModuleRoutes` from the kernel registry, and `enabledModules`.

## Notes
- Because `wireModulesIntoCore()` runs at import time and the routes come from `enabledModules`, the tests depend on the observability module being enabled and its audit route being registered under `/:locale`.
- Both tests return the `router.push` promise, so the route is resolved before mounting.
- Tests share a single module-level router, so the route state persists between tests.
