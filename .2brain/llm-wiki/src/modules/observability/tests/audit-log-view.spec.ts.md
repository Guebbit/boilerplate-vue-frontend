---
source: src/modules/observability/tests/audit-log-view.spec.ts
generated_at: 2026-12-14T11:05:18.256620+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/observability/tests/audit-log-view.spec.ts

## Purpose
Unit spec for the `AuditLog.vue` page. It checks one behavior: the page reads `target` from its own query string and passes it directly to `AdminAuditTab`. This means a "History" link (from `UserTarget.vue`) and the plain `/audit` nav entry both land on the same page, scoped correctly. `AdminAuditTab` is stubbed here, and its own fetching is covered by `admin-audit-tab.spec.ts`.

## Key elements
- `router`: a `vue-router` instance with memory history. It has a `/:locale` route (component `RouterView`) whose children come from `collectModuleRoutes(enabledModules)`, so the real module routes are used.
- `mountAuditLog()`: mounts `AuditLog` with the router, Vuetify and i18n plugins, and `AdminAuditTab` stubbed.
- `beforeEach`: calls `loadLocale('en')`.
- Test "with no target query param": navigates to `/en/audit`. It expects `AdminAuditTab` to get `endpoint` = `'tenant'` and the `target` prop to satisfy `toBeUndefined`, which is the site's whole trail.
- Test "with a target query param": navigates to `/en/audit?target=o1`. It expects `AdminAuditTab`'s `target` prop to be `'o1'`.

## Relationships
- `src/modules/observability/views/AuditLog.vue`: the component under test (imported as `../views/AuditLog.vue`).
- `src/modules/observability/components/AdminAuditTab.vue`: the child that is stubbed. The spec imports it only to locate it with `getComponent` and to assert on its props.
- `tests/support/unit/wire-modules.ts`: `wireModulesIntoCore()` is called at module load, before the router is built. It wires the modules into the core so `collectModuleRoutes(enabledModules)` can resolve the real routes.
- It also depends on `@/i18n`, `@/ui/vuetify`, `@/kernel/registry` and `@/modules`.

## Notes
- The tests return the `router.push(...)` promise, so the route is settled before mounting.
- `wire-modules.ts` is imported with an explicit `.ts` extension and a relative path (`../../../../tests/support/unit/`).
- The router is shared across both tests. The second test's `router.push` replaces the first route.
