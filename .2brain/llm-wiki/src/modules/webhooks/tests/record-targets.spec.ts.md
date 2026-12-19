---
source: src/modules/webhooks/tests/record-targets.spec.ts
generated_at: 2026-12-19T06:23:30.619047+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/webhooks/tests/record-targets.spec.ts

## Purpose
A Vitest spec checking that the `webhooks` module declares the staff page for the records it owns. It reads the declaration the way the audit log and the notification bell do: through the kernel registry, with only this module installed.

## Key elements
- **`describe('the audit targets webhooks declares')`**: the single test suite.
- **`it.each([['webhook_subscription', 'WebhookTarget']])`**: a parameterized case. Each row is a record type plus the route name expected for it. The only row maps `webhook_subscription` to `WebhookTarget`.
- **Test body**:
  - It calls `collectModuleAuditTargets([appModule])` to gather the module's declared targets.
  - It passes the result to `registerAuditTargets(...)`.
  - It asserts that `auditTargetRouteOf(type)` returns the expected route.

## Relationships
- Imports the default export of `src/modules/webhooks/module.ts` as `appModule`. This is the module under test, and it is the only module passed to `collectModuleAuditTargets`.
- The kernel helpers it calls (`collectModuleAuditTargets`, `registerAuditTargets`, `auditTargetRouteOf`) are imported from `@/kernel/registry.ts` and `@/kernel/record-routes.ts`. They are not graph neighbors of this file.

## Notes
- Registration runs inside each test case. Anything beyond `webhook_subscription` would need another row in the `it.each` table.
- Because only `appModule` is registered, the test fails if the webhooks module itself does not declare the target. It cannot pass because another module declared it.
