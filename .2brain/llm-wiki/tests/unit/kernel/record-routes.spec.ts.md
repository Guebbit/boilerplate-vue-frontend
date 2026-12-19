---
source: tests/unit/kernel/record-routes.spec.ts
generated_at: 2026-12-19T06:42:34.219358+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/kernel/record-routes.spec.ts

## Purpose
Vitest unit tests for the audit-target and event-target registries in `src/kernel/record-routes.ts`. They check that each registry answers only for types or families that were registered, and that installing a new list replaces the previous one instead of adding to it.

## Key elements
- **`describe('the audit-target registry')`**
  - Registers `{ order: 'OrderTarget' }`. It expects `auditTargetRouteOf('order')` to return `'OrderTarget'`.
  - It uses `toBeUndefined` for an unregistered type (`'api_key'`) and for a prototype name (`'toString'`).
  - A second test registers `{}` after an earlier registration and expects `'order'` to resolve to nothing (`toBeUndefined`).
- **`describe('the event-target registry')`**
  - Registers `{ user: 'UserTarget', 'user.erased': false }`. It expects `user.registered` to resolve to `'UserTarget'` through its family.
  - It expects `user.erased` to be `toBeUndefined`, so an exact event name wins over its family and `false` opts that event out.
  - An undeclared family (`unknown.thing`) and a prototype-named family (`constructor.x`) both resolve to nothing.
  - Re-registering with `{}` clears the earlier `user` family route.
- **Functions under test:** `registerAuditTargets`, `auditTargetRouteOf`, `registerEventTargets` and `eventTargetRouteOf`, all imported from the module `src/kernel/record-routes.ts` (aliased as `@/kernel/record-routes.ts` in the import).

## Relationships
The graph lists no neighbors. The file imports only `vitest` and the record-routes module under test, and it exercises that module's public API directly.

## Notes
- Each test calls its `register*` function itself and relies on that for setup. There is no reset hook, so the replace-on-reinstall behavior is what isolates the tests from one another.
- Event names are looked up by family, which appears to be the part before the first `.`, as in `user.registered` mapping to `user`.
- Every lookup is checked against prototype names (`toString`, `constructor`) to confirm that inherited object properties are never returned as routes.
