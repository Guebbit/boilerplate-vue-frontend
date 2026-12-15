---
source: tests/unit/kernel/record-routes.spec.ts
generated_at: 2026-12-15T05:37:42.372620+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/kernel/record-routes.spec.ts

## Purpose
Vitest unit spec for the audit-target and event-target registries in `src/kernel/record-routes.ts`. It pins two behaviors: each registry answers only for types or families that were registered, and installing a new list replaces the previous one instead of adding to it.

## Key elements
- **`describe('the audit-target registry')`**
  - Registers `{ order: 'OrderTarget' }`. `auditTargetRouteOf('order')` returns `'OrderTarget'`. An unregistered type (`'api_key'`) and a prototype name (`'toString'`) both satisfy `toBeUndefined()`.
  - Calling `registerAuditTargets({})` after a registration leaves `'order'` unresolved (`toBeUndefined()`).
- **`describe('the event-target registry')`**
  - Registers `{ user: 'UserTarget', 'user.erased': false }`. `eventTargetRouteOf('user.registered')` resolves through the `user` family to `'UserTarget'`. `'user.erased'` satisfies `toBeUndefined()`, so an exact event name wins over its family, and `false` acts as an opt-out.
  - An undeclared family (`'unknown.thing'`) and a prototype name (`'constructor.x'`) satisfy `toBeUndefined()`.
  - Calling `registerEventTargets({})` after a registration leaves `'user.registered'` unresolved (`toBeUndefined()`).

## Relationships
It imports `auditTargetRouteOf`, `eventTargetRouteOf`, `registerAuditTargets` and `registerEventTargets` from the `@/kernel/record-routes.ts` module (`src/kernel/record-routes.ts`), and it exercises only that public API. The dependency graph lists no neighbors for this file.

## Notes
- The tests have no reset hook. Each test re-registers its own list, which relies on replace-on-install semantics to keep tests independent.
- The prototype-name checks (`toString`, `constructor.x`) guard against lookups that fall through to `Object.prototype`.
- Event names are matched on their family, the part before the first `.`. This is inferred from the test inputs, and the implementation isn't visible here.
