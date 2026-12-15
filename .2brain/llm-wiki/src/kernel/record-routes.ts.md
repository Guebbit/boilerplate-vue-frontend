---
source: src/kernel/record-routes.ts
generated_at: 2026-12-15T05:20:42.106036+00:00
model: claude-code:claude-sonnet-5-5
---

# src/kernel/record-routes.ts

## Purpose
Maps records to the staff page that displays them, for two readers that name records they don't own: the audit log (by target type) and the webhook delivery log (by event family or event name). The enabled modules' `auditTargets` and `eventTargets` are installed once at boot. This is needed because the kernel can't import `@/modules`, and those readers can't import the modules that own the records.

## Key elements
- `registerAuditTargets(targets)` — installs the audit-target map (target type → route name), built by `collectModuleAuditTargets`. Replaces the previous map rather than appending.
- `auditTargetRouteOf(type)` — returns the route name for an audit row's `targetType`. Returns `undefined` if no enabled module declares that type.
- `registerEventTargets(targets)` — installs the event-target map (family or exact event name → route name, or `false`), built by `collectModuleEventTargets`. Replaces the previous map rather than appending.
- `eventTargetRouteOf(eventName)` — returns the route name for the record a parked event was about. Event names have the form `<family>.<what happened>`.

## Relationships
No graph neighbors, and the file has no imports. Its doc comments describe these collaborators, none of which are graph neighbors:
- The boot code (`main.ts`) calls the register functions.
- `collectModuleAuditTargets` and `collectModuleEventTargets` produce the maps passed to them.
- The audit log and the webhook delivery log read the maps through the `*RouteOf` functions.

## Notes
- State is module-level and starts as an empty map. Until the register functions are called, every lookup returns `undefined`.
- `eventTargetRouteOf` tries the exact event name first, then the family (the part before the first `.`). This lets a family's page have exceptions for events whose record is gone.
- A value of `false` marks an event whose record is gone. `eventTargetRouteOf` returns `undefined` for it, the same as for an undeclared family. The function's `route || undefined` also turns an empty string into `undefined`.
- Lookups use `Object.hasOwn`, so inherited keys such as `constructor` never match.
