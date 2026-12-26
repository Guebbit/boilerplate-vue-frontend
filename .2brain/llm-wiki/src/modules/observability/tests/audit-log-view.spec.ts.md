---
source: src/modules/observability/tests/audit-log-view.spec.ts
source_sha256: fa7670ca00eccb4baf041459e86fdffe574c61e956464ac1bad7db3ce0716880
context_sha256: 7c32ac69c8b8882d9577a56fb10d8abd93cfd4a1ae8573b1e0378d2ee974857e
generated_at: 2026-12-24T23:42:19.734971+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/observability/tests/audit-log-view.spec.ts

## Purpose
Vitest spec for the `AuditLog.vue` page. It checks one behavior: the page reads `target` from its own query string and passes it directly to `AdminAuditTab`. A "History" link (from `UserTarget.vue`) and the plain `/audit` nav entry therefore both land on the same page, scoped correctly. `AdminAuditTab` is stubbed, because its fetching is covered by `admin-audit-tab.spec.ts`.

## Key elements
- `router`: a memory-history `vue-router` instance. It has a `/:locale` route using `RouterView`, with children from `collectModuleRoutes(enabledModules)`, so the module routes are the real ones.
- `mountAuditLog()`: mounts `AuditLog` with the router, Vuetify and i18n plugins, and `AdminAuditTab` stubbed.
- `beforeEach`: calls `loadLocale('en')`.
- Test "with no target query param": after pushing `/en/audit`, `AdminAuditTab` gets `endpoint` = `'tenant'` and `target` is unset (`toBeUndefined`). This is the site's whole trail.
- Test "with a target query param": after pushing `/en/audit?target=o1`, `AdminAuditTab` gets `target` = `'o1'`. This is a single record's history.

## Relationships
- `AuditLog.vue` (`../views/AuditLog.vue`): the component under test. It is not a listed graph neighbor of this spec.
- `src/modules/observability/components/AdminAuditTab.vue`: the child component. It is stubbed, and the test finds it with `getComponent` to assert its props.
- `tests/support/unit/wire-modules.ts`: `wireModulesIntoCore()` runs at import time, before the router is built, so the module registry is wired into core.
- Other imports: `@/i18n`, `@/ui/vuetify`, `@/kernel/registry` (`collectModuleRoutes`) and `@/modules` (`enabledModules`).

## Notes
- The tests are asynchronous. Each one returns the `router.push(...)` promise and mounts only after navigation resolves, so the route query is set before `AuditLog` reads it.
- Only the props passed to the stub are asserted. Rendering and data fetching are not tested here.
