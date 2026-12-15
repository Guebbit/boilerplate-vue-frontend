---
source: src/modules/observability/audit-target.ts
source_sha256: 239edeebc9cba243181faf072983a14d424750f757d0359d78aec250110bd4b0
context_sha256: ba7ceb70eacd509c3cd9cafd995bf3cdfec3afc21580d5fdbfa32f55fda34e5c
generated_at: 2026-12-14T11:02:13.986106+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/observability/audit-target.ts

## Purpose
Decides how an audit-log row's target is displayed and linked. It turns a row's `targetType`/`targetId` into a router location for the target record's detail page (when an enabled module declared one via `AppModule.auditTargets`) and produces a short, table-friendly form of the target id.

## Key elements
- `shortTargetId(id)`: Shortens an id for a table cell. A 24-character hex string (a record id) is shown via `shortRef`, i.e. its last eight characters (the `#ref` used elsewhere). Any other id, such as a digest or language tag, is shown by its first eight characters. The full id is meant to remain in the link's accessible name and the target filter.
- `auditTargetLocation(router, targetType?, targetId?)`: Returns a `RouteLocationRaw` for the record's page, or `undefined`. It looks up the route name with `auditTargetRouteOf(targetType)`, then calls `linkIfRouted(router, routeName, { id: targetId })`. It returns `undefined` for a type with no page (e.g. API key, locale entry, session), a row with no target, or a module the build does not ship. The caller falls back to plain text in those cases.

## Relationships
- Imports `shortRef`, `auditTargetRouteOf`, and `linkIfRouted` from shared infrastructure and kernel modules; none of these are graph neighbors of this file.
- `src/modules/observability/components/AdminAuditTab.vue` is a graph neighbor and presumably the consumer that renders target cells with these helpers. The file content shown does not confirm this.
- `src/modules/observability/index.ts` is a graph neighbor of this file. The shown content does not say how.
- `src/modules/observability/tests/audit-target.spec.ts` is the spec for this module.

## Notes
- `auditTargetLocation` takes only a minimal `{ hasRoute }` router shape, not a full `Router`.
- The 24-hex check is case-insensitive (`/^[\da-f]{24}$/i`).
- Record ids are shown by their last eight characters because the first eight encode the creation second. Other ids use their first eight, which the log lines also start with.
