---
source: src/modules/observability/views/AuditLog.vue
source_sha256: 541849420f1f9d84446feed6bcca50b3ebce5ef91d24b88a0058184cf3fa5ec0
context_sha256: 142a93187d8f78f3830747253a0cdfa8b1af49a605d615f46c67733176244015
generated_at: 2026-12-29T06:07:55.258728+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/observability/views/AuditLog.vue

## Purpose
Page view for the site's own audit trail. It is reachable by any tenant role that holds `read:AuditLog` (`manager`, `support`, `moderator`, `admin`). This differs from `Admin.vue`'s installation-wide tab, which only the platform `operator` can see. The page also shows the history of a single record when it is opened with `?target=<id>`. That link comes from the "History" link on `UserTarget.vue` and `OrderTarget.vue`.

## Key elements
- **`<script>` block**: sets the component `name` to `AuditLogPage`. This gives devtools and `<KeepAlive>` a stable name, because `<script setup>` can't declare one.
- **`target` (computed)**: reads the record id from `route.query['audit-target']`, falling back to `route.query.target`. It returns `undefined` when neither is set or when the value is repeated (a malformed link).
- **Query normalisation (runs once at setup)**: if `target` is in the query, it is renamed to `audit-target` and all other keys are kept. An `audit-target` that is already present wins. The change is applied with `router.replace`.
- **`heroTitle` (computed)**: uses `audit-log-page.page-title-target` with the target when one is set. Otherwise it uses `audit-log-page.page-title`.
- **Template**: a `#audit-log-page` wrapper containing `PageHeader` (with `-mx-4`) and `AdminAuditTab`.

## Relationships
- **`../components/AdminAuditTab.vue`**: rendered with `endpoint="tenant"` and `:target="target"`. It does the fetching and rendering. Its filter form writes the route query, and this page reads that query back.
- **`../tests/audit-log-view.spec.ts`**: the spec for this view.
- **`@/ui/molecules/PageHeader.vue`**: renders the title.
- **`observability/routes.ts`**: per the template comment, this route's `meta.customHero` stops `LayoutDefault` from rendering its own hero.

## Notes
- The page sets its own title because it depends on the record in the address. A static meta key can't carry that, which is why `customHero` is used.
- The `target` to `audit-target` rename means that once the page has opened, the filter owns the value. A new search or Reset in the filter changes which record the page names.
- The `router.replace` call is deliberately not awaited. The file's lint comment says failed navigations are reported through `router.onError` (`app/router/index.ts`).
