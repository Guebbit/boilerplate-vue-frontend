---
source: tests/unit/kernel/record-routes.spec.ts
generated_at: 2026-12-14T09:12:27.223825+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/kernel/record-routes.spec.ts

## Purpose
Vitest unit tests for the audit-target and event-target registries in `src/kernel/record-routes.ts` (imported as `@/kernel/record-routes.ts`). They pin down two behaviors: each registry answers only for types it was explicitly given (including not leaking prototype property names), and installing a new list replaces the previous one rather than merging with it.

## Key elements
- **`describe('the audit-target registry')`**
  - Registers `{ order: 'OrderTarget' }`. Checks `auditTargetRouteOf('order')` returns `'OrderTarget'`, and `'api_key'` and `'toString'` give no answer (`toBeUndefined`).
  - Checks that a second `registerAuditTargets({})` call clears the earlier `order` entry.
- **`describe('the event-target registry')`**
  - Checks lookup by family. With `{ user: 'UserTarget', 'user.erased': false }`, `eventTargetRouteOf('user.registered')` returns `'UserTarget'`. The exact name `'user.erased'` takes precedence over its family and gives no answer (`toBeUndefined`).
  - Checks that an undeclared family (`'unknown.thing'`) and a prototype name (`'constructor.x'`) give no answer.
  - Checks that re-registering with `{}` clears the earlier `user` entry.
- **Functions under test:** `registerAuditTargets`, `auditTargetRouteOf`, `registerEventTargets`, `eventTargetRouteOf`.

## Relationships
Imports the four functions above from `@/kernel/record-routes.ts` (the `src/kernel/record-routes.ts` module). It has no other dependencies or graph neighbors.

## Notes
- Event routes are resolved by family, which is the part of the event name before the dot. An exact event-name entry overrides the family entry, and `false` appears to mark an event as having no target.
- Each test registers its own state and none resets it afterwards. The registries look like module-level state, so tests rely on calling `register*` at the start of each case.
