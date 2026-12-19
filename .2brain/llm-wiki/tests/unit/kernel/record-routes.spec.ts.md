---
source: tests/unit/kernel/record-routes.spec.ts
source_sha256: 24711a4374343b008e029bff7f161fc357b55b00e2e4d5e64f640ac07c476a9b
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-19T04:44:49.447685+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/kernel/record-routes.spec.ts

## Purpose
Unit tests for the audit-target and event-target registries exported from `src/kernel/record-routes.ts`. They pin down two guarantees: a registry answers only for types or families that were registered, and installing a new list replaces the previous one instead of adding to it.

## Key elements
- **`audit-target registry` tests**
  - `registerAuditTargets({ order: 'OrderTarget' })` makes `auditTargetRouteOf('order')` return `'OrderTarget'`.
  - Unregistered types (`'api_key'`) and prototype names (`'toString'`) are expected to be undefined (`toBeUndefined`).
  - Registering `{}` after a populated list leaves `auditTargetRouteOf('order')` undefined.
- **`event-target registry` tests**
  - Lookup is by family. With `user: 'UserTarget'` registered, `eventTargetRouteOf('user.registered')` returns `'UserTarget'`.
  - An exact event name overrides its family. Registering `'user.erased': false` makes `eventTargetRouteOf('user.erased')` undefined, even though `user` is registered.
  - An undeclared family (`'unknown.thing'`) yields an undefined result. So does a prototype name (`'constructor.x'`).
  - Re-registering with `{}` clears earlier registrations.

## Relationships
The file imports `auditTargetRouteOf`, `eventTargetRouteOf`, `registerAuditTargets` and `registerEventTargets` from the kernel module under test, and tests nothing else. It has no graph neighbors.

## Notes
- The tests have no setup or teardown. Each one resets the registry by calling the register function itself, so they rely on the replace-on-install behavior.
- The prototype-name checks (`toString`, `constructor.x`) guard against lookups that fall through to `Object.prototype` properties.
- `false` is a valid event-target value. It opts a specific event out of its family's route.
