---
source: tests/unit/kernel/record-routes.spec.ts
generated_at: 2026-12-14T12:27:54.064154+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/kernel/record-routes.spec.ts

## Purpose
Vitest unit tests for the audit-target and event-target registries in `src/kernel/record-routes.ts`. They check that each registry only answers for types or families that were registered, and that installing a new list replaces the old one rather than adding to it.

## Key elements
- **`audit-target registry` tests**
  - A registered type (`order`) returns its route (`'OrderTarget'`).
  - An unregistered type (`api_key`) yields no route (asserted with `toBeUndefined`).
  - A prototype name (`toString`) yields no route.
  - Calling `registerAuditTargets({})` after a previous install clears the earlier entries.
- **`event-target registry` tests**
  - Lookup is by family: `user.registered` resolves through the `user` entry to `'UserTarget'`.
  - An exact event name overrides its family. `'user.erased': false` makes `eventTargetRouteOf('user.erased')` yield no route, even though `user` is registered.
  - An undeclared family (`unknown.thing`) yields no route.
  - A prototype-named family (`constructor.x`) yields no route.
  - Re-installing with `{}` clears the earlier entries.
- **Functions under test:** `registerAuditTargets`, `registerEventTargets`, `auditTargetRouteOf` and `eventTargetRouteOf`, all imported from the module under test.

## Relationships
There are no graph neighbors. The file depends only on `vitest` and on the module under test, `src/kernel/record-routes.ts`, imported through the `@/` alias.

## Notes
- The tests don't reset registry state between cases. Each test installs its own list first, and re-installing replaces the previous one, so the tests are independent of each other.
- The prototype-name cases (`toString`, `constructor`) guard against lookups that would wrongly find inherited object properties.
- In event-target routes, `false` marks an event as having no target.
