---
source: src/kernel/record-routes.ts
generated_at: 2026-12-14T08:16:43.487890+00:00
model: claude-code:claude-sonnet-5-5
---

# src/kernel/record-routes.ts

## Purpose
Holds the mapping from records to the staff page that shows them, for the two readers that name records they don't own: the audit log (by target type) and the webhook delivery log (by event family or event name). Enabled modules' `auditTargets` and `eventTargets` are installed once at boot. This is needed because the kernel may not import `@/modules`, and those readers may not import the modules that own the records.

## Key elements
- `registerAuditTargets(targets)`: Installs the audit target map (target type to route name, from `collectModuleAuditTargets`). Replaces any previous map rather than appending.
- `auditTargetRouteOf(type)`: Returns the route name declared for an audit row's `targetType`, or `undefined` if no enabled module declares it.
- `registerEventTargets(targets)`: Installs the event target map (family or event name to route name, or `false`, from `collectModuleEventTargets`). Replaces any previous map.
- `eventTargetRouteOf(eventName)`: Returns the route name for the record a parked event was about. Event names have the form `<family>.<what happened>`. An exact event name match wins over the family match. Returns `undefined` if the record is gone or the family is undeclared.

## Relationships
No graph neighbors; this file has no dependencies on other files in the graph. Per its own comments, the register functions are called once at boot from `main.ts`, and the lookups serve the audit log and the webhook delivery log.

## Notes
- State is module-level and starts empty, so lookups return `undefined` until the register functions have been called.
- `false` in the event targets marks an event whose record is gone. `eventTargetRouteOf` turns it into `undefined`, as it does for any falsy route. This lets a family have a page while specific events in it are exceptions.
- Lookups use `Object.hasOwn`, so inherited keys such as `toString` are never matched.
- Only the family prefix before the first `.` is used for the fallback match.
