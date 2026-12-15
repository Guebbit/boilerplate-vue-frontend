---
source: src/modules/observability/tests/routes.spec.ts
source_sha256: ce5258981a1222216ad090c6972760f6654ef9696a0863278bc7baef43d06ad8
context_sha256: 703e6df063c6b2dcaf158c88d62dc0b146ae40dfea95c7b9d18ea285fcd01ad9
generated_at: 2026-12-14T11:06:45.130728+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/observability/tests/routes.spec.ts

## Purpose
A Vitest spec that pins the access requirements declared by every route in the observability module (the console, the site's audit trail and the realtime playground). It guards against a route silently losing its `meta.access`, which would leave it publicly reachable while every other test keeps passing. It checks that the declarations exist; enforcement is covered by the router spec.

## Key elements
- `byName(name)`: helper that finds a route record in the imported `routes` array by its `name`.
- `it.each` table in `describe('observability route access')`: for each route, asserts it exists, that `meta.access` is `'auth'`, and that `meta.can` equals `[action, subject]`. Expected values are written out literally rather than derived from the records. Current expectations:
  - `Admin`: `auth`, `read`, `ObservabilitySnapshot`
  - `AuditLog`: `auth`, `read`, `AuditLog`
  - `RealtimePlayground`: `auth`, `read`, `ObservabilitySnapshot`
- Completeness test ("declares no route this file does not know about"): checks that the sorted route names are exactly `Admin`, `AuditLog` and `RealtimePlayground`. A new route therefore fails the suite until someone decides its access and adds it here.

## Relationships
- Imports the default export of `../routes` (`src/modules/observability/routes.ts`) and asserts directly on its raw `RouteRecordRaw[]` records, not on a resolved router. No locale prefix or app bootstrap is needed.

## Notes
- The spec lives with the module on purpose: these facts belong to the observability domain, so deleting the domain should not break a platform-wide spec (see `docs/understand/modules.md`).
- The `action ? [action, subject] : undefined` branch handles rows without a permission. Every current row has one.
