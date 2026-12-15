---
source: src/kernel/record-routes.ts
source_sha256: 672c6a467db41a8cca59ba1f8db3a75891a8912c1009034e5ccd4e056c11a4ee
context_sha256: 2a4b8df7f33caa848982824cc63f6076fdb403471cffdb2c992a71798564b627
generated_at: 2026-12-14T10:04:50.477155+00:00
model: claude-code:claude-sonnet-5-5
---

# src/kernel/record-routes.ts

## Purpose
Holds the route-name lookups that tell staff which page shows a record, for two readers that name records they don't own: the audit log (by target type) and the webhook delivery log (by event family or event name). The enabled modules' targets are installed once at boot. That keeps the kernel from importing `@/modules`, and keeps those readers from importing the modules that own the records.

## Key elements
- `registerAuditTargets(targets)`: installs the audit-target map (target type to route name), as built by `collectModuleAuditTargets`. It replaces the previous map rather than appending.
- `auditTargetRouteOf(type)`: returns the route name for an audit row's `targetType`. It returns `undefined` if no enabled module declares that type.
- `registerEventTargets(targets)`: installs the event-target map (family or exact event name to route name, or `false`), as built by `collectModuleEventTargets`. It also replaces rather than appends.
- `eventTargetRouteOf(eventName)`: returns the route name for the record a parked event was about. Event names have the form `<family>.<what happened>`. It checks the exact event name first, then the family (the part before the first `.`). It returns `undefined` if the record is gone or no module declares the family.

## Relationships
- `tests/cross-cutting/module-map.spec.ts` is the only listed neighbor. It is a cross-cutting test of the module map. This file's content shows nothing about what it asserts.

## Notes
- State is module-level and mutable. Until the register functions are called, both maps are empty and every lookup returns `undefined`.
- Lookups use `Object.hasOwn`, so inherited keys such as `toString` are never treated as targets.
- In the event map, `false` marks an event whose record is gone. `eventTargetRouteOf` turns it into `undefined`, as it does any falsy route.
- Because an exact event name beats its family, a family can point to a page while specific events in it are set to `false`.
