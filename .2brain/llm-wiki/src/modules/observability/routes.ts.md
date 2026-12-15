---
source: src/modules/observability/routes.ts
source_sha256: e387bd2a7bb89529130c85d3e9e120171851bd28d97a0e20c086871b3184ffeb
context_sha256: 840eca898568f5ed51876a11f0487eea6c174831c6a9f49265841077c468dca7
generated_at: 2026-12-14T11:04:30.133393+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/observability/routes.ts

## Purpose
Route table for the observability domain. It defines three authenticated pages: the platform-operator admin console, the site's own audit log, and a realtime SSE playground over the same metrics stream. Each route is gated by `meta.access`/`meta.can` and its view is lazy-loaded, so a bundle only loads when a visitor with the matching rule navigates there.

## Key elements
- **Default export**: an array of `RouteRecordRaw` (checked with `satisfies`) holding the module's route records.
- **`admin`** (`Admin`): requires `read` on `ObservabilitySnapshot`. Loads `src/modules/observability/views/Admin.vue`. Title key is `admin-page.page-title`.
- **`audit`** (`AuditLog`): requires `read` on `AuditLog`. Loads `src/modules/observability/views/AuditLog.vue`. Title key is `audit-log-page.page-title`. Sets `customHero: true`.
- **`playground/realtime`** (`RealtimePlayground`): requires `read` on `ObservabilitySnapshot`. Loads `src/modules/observability/views/RealtimePlayground.vue`. Title key is `realtime-playground-page.page-title`.

## Relationships
- `src/modules/observability/module.ts` is the module entry. The doc comment says these routes are mounted under the app's module registry, which presumably means `module.ts` supplies this array.
- `src/modules/observability/tests/routes.spec.ts` is the spec for this route table.

## Notes
- All three routes use `access: 'auth'`. Fine-grained gating comes from `meta.can` as an action/subject pair.
- The audit log is held by a different, tenant-scoped rule than the operator-only console, according to the file's doc comment. This is why it uses `AuditLog` rather than `ObservabilitySnapshot`.
- `customHero: true` on `audit` means `AuditLog.vue` renders its own `PageHeader`. When `?target=` is set, that header shows the scoped record's id. The static `title` key is still used for `document.title`.
- Paths are relative (no leading slash), so the module mount point determines the full URL.
