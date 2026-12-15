---
source: src/modules/users/tests/record-targets.spec.ts
generated_at: 2026-12-14T11:14:41.611554+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/users/tests/record-targets.spec.ts

## Purpose
A Vitest spec that checks which staff pages the `users` module declares for the records it owns. It reads them the way the audit log and notification bell do: through the registry, with only the users module installed.

## Key elements
- **Audit targets suite**: registers the module's audit targets and expects `auditTargetRouteOf('user')` to return `'UserTarget'`.
- **Event targets suite**: registers the module's event targets and expects `eventTargetRouteOf('user.updated')` to return `'UserTarget'`.
- **`user.erased` test**: asserts with `toBeUndefined()` that `eventTargetRouteOf('user.erased')` yields nothing, because the record is gone.
- Both suites use `it.each` for the type/event-to-route cases, so more cases can be added as rows.

## Relationships
- Imports the default export of `src/modules/users/module.ts` (`appModule`). This is the only module passed to the collectors, so the tests cover only what users declares.

## Notes
- Each test re-registers the targets before asserting, so it doesn't depend on test order.
- The `user.erased` case documents that an event can deliberately have no target page.
- The collector and route-lookup helpers come from the kernel (`@/kernel/registry.ts` and `@/kernel/record-routes.ts`). They are outside this file's direct graph neighbors.
