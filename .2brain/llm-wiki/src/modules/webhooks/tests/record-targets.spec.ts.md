---
source: src/modules/webhooks/tests/record-targets.spec.ts
source_sha256: 86e9e7f79fe77a48890533e09d2d2c7ded26760c236d452cc4b2e0a30b87e6eb
context_sha256: 57495c9ac55d40a30797ac7f12065bc13b8fd1bc5e2940a3af9eb72329717700
generated_at: 2026-12-24T23:43:29.967167+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/webhooks/tests/record-targets.spec.ts

## Purpose
A Vitest spec that checks the `webhooks` module declares the staff page for each record type it owns. It reads the declaration the way the audit log and notification bell do: through the kernel registry, with only this module installed.

## Key elements
- **`describe('the audit targets webhooks declares')`**: the single test suite.
- **`it.each([['webhook_subscription', 'WebhookTarget']])`**: a parameterized case table of `[type, route]` pairs. Each row checks that a record type resolves to the expected route name. Currently the only row maps `webhook_subscription` to `WebhookTarget`.
- **Test body**: calls `registerAuditTargets(collectModuleAuditTargets([appModule]))`, then asserts `auditTargetRouteOf(type)` equals `route`.

## Relationships
- Imports the default export of `src/modules/webhooks/module.ts` as `appModule`. That is the module whose declared audit targets are under test.
- It also imports `collectModuleAuditTargets`, `registerAuditTargets` and `auditTargetRouteOf` from the kernel (`@/kernel/registry.ts` and `@/kernel/record-routes.ts`). These files are not graph neighbors, so they are listed here only as imports.

## Notes
- Only `appModule` is passed to the collector. This keeps the test isolated from other modules' declarations.
- To cover another record type the module owns, add a `[type, route]` row to the `it.each` table.
