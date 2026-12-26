---
source: tests/unit/kernel/record-routes.spec.ts
source_sha256: 24711a4374343b008e029bff7f161fc357b55b00e2e4d5e64f640ac07c476a9b
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-24T23:58:16.046460+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/kernel/record-routes.spec.ts

## Purpose
Unit tests for the audit-target and event-target registries in the kernel module imported as `@/kernel/record-routes.ts`. They check that each registry answers only for types or families that were registered, including never matching prototype property names, and that installing a new list replaces the previous one instead of merging with it.

## Key elements
- **`registerAuditTargets` / `auditTargetRouteOf`**: Tests that `registerAuditTargets({ order: 'OrderTarget' })` makes `auditTargetRouteOf('order')` return `'OrderTarget'`. An unregistered type (`'api_key'`) and a prototype name (`'toString'`) give an undefined result (asserted with `toBeUndefined`). A second call with `{}` clears the earlier registration.
- **`registerEventTargets` / `eventTargetRouteOf`**: Tests three behaviors:
  - Lookup is by family, so `'user.registered'` resolves to the `user` entry (`'UserTarget'`).
  - An exact event name overrides its family. `'user.erased': false` makes `eventTargetRouteOf('user.erased')` give an undefined result, even though the `user` family is registered.
  - An undeclared family (`'unknown.thing'`) and a prototype name (`'constructor.x'`) give an undefined result. A re-install with `{}` clears the earlier registration.

## Relationships
This file has no graph neighbors. It imports the four functions under test from `@/kernel/record-routes.ts` (a path alias) and from `vitest`.

## Notes
- The tests share module-level registry state and have no reset hooks. Each test installs its own list first, and the "replaces" tests install `{}` last, so the registries are left empty after each test.
- The prototype-name cases (`toString`, `constructor.x`) guard against lookups that fall through to `Object.prototype`.
- In the event registry, `false` as a value means "no target" for that exact name. The tests don't show what other value types are allowed.
