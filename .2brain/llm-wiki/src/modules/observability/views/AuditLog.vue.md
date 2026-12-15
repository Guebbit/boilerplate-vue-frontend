---
source: src/modules/observability/views/AuditLog.vue
source_sha256: 6a5deb98c28d24811c2d7d4a4303a7c001c4a58ef03aeb90af8bcf4847831c1f
context_sha256: 142a93187d8f78f3830747253a0cdfa8b1af49a605d615f46c67733176244015
generated_at: 2026-12-14T11:08:22.610446+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/observability/views/AuditLog.vue

## Purpose
Route-level page for the site's own audit trail. It is reachable by any tenant role that holds `read:AuditLog` (`manager`, `support`, `moderator`, `admin`), unlike `Admin.vue`'s installation-wide tab, which is limited to platform `operator`s. It also serves as a single record's history: `?target=<id>` pre-fills the target filter. This is set by the "History" link on `UserTarget.vue` and similar target components.

## Key elements
- **`export default { name: 'AuditLogPage' }`**: a separate non-setup `<script>` block. It gives the SFC a stable `name` for devtools and `<KeepAlive>`, because `<script setup>` can't declare one.
- **`target`** (computed): the `target` query param when it is a string. It is `undefined` when absent or repeated (a malformed link).
- **`heroTitle`** (computed): `audit-log-page.page-title-target` (with the target interpolated) when `target` is set, otherwise `audit-log-page.page-title`. Strings come from `useI18n`.
- **Template**: a root `#audit-log-page` div containing a `PageHeader` (`-mx-4` class) and `<AdminAuditTab endpoint="tenant" :target="target" />`.

## Relationships
- **`src/modules/observability/components/AdminAuditTab.vue`**: does all the fetching and rendering. This view passes it `endpoint="tenant"` and the initial `target`. The filter stays editable inside the tab.
- **`src/modules/observability/tests/audit-log-view.spec.ts`**: the spec for this view.
- Also uses `vue-router`'s `useRoute` and `vue-i18n`, plus a shared `PageHeader` component for the header.

## Notes
- The route sets `meta.customHero` (in `src/modules/observability/routes.ts`), so `LayoutDefault` renders no hero of its own. This page draws its own header because the title depends on `?target=`, which a static meta key can't carry.
- `route.query` is read reactively, but this page never writes the URL back as the filter form is used. `WebhookDeliveries.vue`, by contrast, has bookmarkable filters.
- `-mx-4` on the header offsets the layout's gutter, since the header brings its own.
