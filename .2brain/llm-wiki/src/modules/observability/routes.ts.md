---
source: src/modules/observability/routes.ts
source_sha256: 9d0f8bc84a1d72d6e3a3488fd43566471907f17473c3255c59948b078b76616f
context_sha256: 840eca898568f5ed51876a11f0487eea6c174831c6a9f49265841077c468dca7
generated_at: 2026-12-29T06:07:46.035788+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/observability/routes.ts

## Purpose
Route table for the observability domain. It defines three authenticated pages: the platform-operator admin console, the site's own audit log, and a realtime SSE playground over the metrics stream. Each route is gated by `meta.access` and `meta.can` and lazy-loaded, so a view's bundle loads only when a permitted visitor navigates to it.

## Key elements
- **Default export**: an array of `RouteRecordRaw` (checked with `satisfies`) containing three routes:
  - `admin` (`Admin`): requires `can: ['read', 'ObservabilitySnapshot']`, title key `admin-page.page-title`, view `./views/Admin.vue`.
  - `audit` (`AuditLog`): requires `can: ['read', 'AuditLog']`, title key `audit-log-page.page-title`, view `./views/AuditLog.vue`. It sets `customHero: true`.
  - `playground/realtime` (`RealtimePlayground`): requires `can: ['read', 'ObservabilitySnapshot']`, title key `realtime-playground-page.page-title`, view `./views/RealtimePlayground.vue`.
- All three routes use `access: 'auth'`.

## Relationships
- `module.ts` is the module definition. The file's doc comment says these routes are mounted under the app's module registry.
- `tests/routes.spec.ts` is the spec for this route table.
- The three views are dynamically imported from `./views/`.

## Notes
- The ability check differs by route. The admin console and playground use `ObservabilitySnapshot`, which the header describes as platform-`operator`-only. The audit log uses `AuditLog`, which the header describes as a different, tenant-scoped rule.
- `customHero: true` on the audit route means `AuditLog.vue` renders its own `PageHeader`. That header's title can include a scoped record's id when the address names one. `document.title` still uses the static `title` key.
- Paths are relative (no leading slash), so the parent module mount decides the final URL.
