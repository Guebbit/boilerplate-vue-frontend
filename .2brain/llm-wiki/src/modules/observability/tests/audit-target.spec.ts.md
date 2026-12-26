---
source: src/modules/observability/tests/audit-target.spec.ts
source_sha256: e006fad4c27fc839fb6b0489742893f6afe53bdd74cfb590e42d0ce6779521ee
context_sha256: b537a41f52fffe529ab78a90d75c07f0851312e070e8a9f45166765626e571fb
generated_at: 2026-12-24T23:42:29.496006+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/observability/tests/audit-target.spec.ts

## Purpose
Vitest spec for `auditTargetLocation` and `shortTargetId` from `src/modules/observability/audit-target.ts`. It checks that an audit target links to a page only when its type has a registered detail route and the current build ships that route. It also checks how target ids are shortened for display.

## Key elements
- `routerWith(...names)`: test helper. It returns a fake router whose `hasRoute(name)` is true only for the given names.
- `beforeEach` in the `auditTargetLocation` suite: calls `registerAuditTargets` with `order`, `user`, `product` and `webhook_subscription`, mapped to `OrderTarget`, `UserTarget`, `ProductTarget` and `WebhookTarget`.
- `auditTargetLocation` cases:
  - Each registered type resolves to `{ name, params: { id } }` when the router has that route.
  - It yields no location (`toBeUndefined`) for a type with no page (`api_key`).
  - It yields no location when no module declared a page, tested by re-registering `{}`.
  - It yields no location when the router lacks the route.
  - It yields no location when the target type or id is missing.
- `shortTargetId` cases:
  - A 24-character record id is shown by its last 8 characters (`'6adc83737c230dfde46df72f'` becomes `'e46df72f'`).
  - A short language tag such as `'es'` is returned whole.
  - A 64-character digest is shown by its first 8 characters.

## Relationships
- Tests `auditTargetLocation` and `shortTargetId` in `src/modules/observability/audit-target.ts`, its graph neighbor.
- Calls `registerAuditTargets` (imported from `@/kernel/record-routes.ts`) to set up the registry of audit target types and route names that `auditTargetLocation` reads.

## Notes
- The registered map is a stand-in for what the owning modules declare. The comments say their own specs verify those declarations.
- `beforeEach` re-registers on every test. The "no enabled module declared a page" test overrides it with `registerAuditTargets({})`.
- The `shortTargetId` tests don't pin down the rule that picks last-8 versus first-8. They only cover three inputs: a 24-character id, a 2-character tag and a 64-character digest.
