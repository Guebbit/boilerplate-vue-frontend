---
source: src/modules/webhooks/tests/record-targets.spec.ts
generated_at: 2026-12-14T11:21:55.306799+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/webhooks/tests/record-targets.spec.ts

## Purpose
A Vitest spec that checks the `webhooks` module declares the staff page for each record type it owns. It reads the declaration the way the audit log and notification bell do: through the kernel registry, with only this module installed.

## Key elements
- **`describe('the audit targets webhooks declares')`**: the only suite in the file.
- **`it.each([['webhook_subscription', 'WebhookTarget']])`**: a table of `(type, route)` pairs. Each pair becomes a test named "names the page of a %s". Currently the only entry maps `webhook_subscription` to the route `WebhookTarget`.
- **Test body**:
  1. Calls `collectModuleAuditTargets([appModule])`, so only the webhooks module is collected.
  2. Passes the result to `registerAuditTargets(...)`.
  3. Asserts that `auditTargetRouteOf(type)` equals the expected route.

## Relationships
- Imports the default export of `src/modules/webhooks/module.ts` as `appModule`. That module's audit target declarations are what the test exercises.

## Notes
- To cover another record type, add a `[type, route]` row to the `it.each` table.
- Registration is done inside each test case, not in a setup hook. The file does no cleanup or reset of the registry between cases.
- The `collectModuleAuditTargets`, `registerAuditTargets` and `auditTargetRouteOf` helpers come from `@/kernel/registry.ts` and `@/kernel/record-routes.ts`.
