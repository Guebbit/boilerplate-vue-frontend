---
source: src/kernel/record-routes.ts
source_sha256: 672c6a467db41a8cca59ba1f8db3a75891a8912c1009034e5ccd4e056c11a4ee
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-19T04:32:07.629546+00:00
model: claude-code:claude-sonnet-5-5
---

# src/kernel/record-routes.ts

## Purpose
Maps records named by two kernel-side readers to the staff page that displays them: the audit log (by target type) and the webhook delivery log (by event family or event name). Enabled modules' `auditTargets` and `eventTargets` are installed once at boot. This is needed because the kernel may not import `@/modules`, and those readers may not import the modules that own the records.

## Key elements
- `registerAuditTargets(targets)`: stores the audit target map (target type to route name), as produced by `collectModuleAuditTargets`. It replaces the previous map rather than appending.
- `auditTargetRouteOf(type)`: returns the route name declared for an audit row's `targetType`. It returns `undefined` if no enabled module declares that type. It uses `Object.hasOwn`, so inherited keys never match.
- `registerEventTargets(targets)`: stores the event target map (family or exact event name to route name, or `false`), as produced by `collectModuleEventTargets`. It replaces the previous map rather than appending.
- `eventTargetRouteOf(eventName)`: returns the route name for the record a parked event was about. Event names have the form `<family>.<what happened>`.

## Relationships
No graph neighbors. The file has no imports, so it depends on no other file in the graph. Per its comments, the register functions are called once at boot, and the audit log and webhook delivery log readers call the lookup functions.

## Notes
- State is module-level and mutable. Lookups return `undefined` until the register functions have run.
- In `eventTargetRouteOf`, an exact event name takes precedence over its family, which lets a family's page have exceptions for events whose record is gone.
- A `false` value marks an event whose record is gone. The lookup turns any falsy route into `undefined`, so a gone record and an undeclared family give the same result.
