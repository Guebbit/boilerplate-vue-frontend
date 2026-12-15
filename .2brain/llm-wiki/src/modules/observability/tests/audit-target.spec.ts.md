---
source: src/modules/observability/tests/audit-target.spec.ts
generated_at: 2026-12-14T11:05:40.082645+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/observability/tests/audit-target.spec.ts

## Purpose
Vitest spec for `auditTargetLocation` and `shortTargetId` from `src/modules/observability/audit-target.ts`. It pins down when an audit-log target gets a link to a detail page (only for types with a declared detail route that exists in the current build) and how target ids are shortened for display.

## Key elements
- `routerWith(...names)`: test helper returning a minimal router stub whose `hasRoute(name)` is true only for the given route names.
- `describe('auditTargetLocation')`:
  - `beforeEach` registers a target-type-to-route-name map through `registerAuditTargets`: `order` → `OrderTarget`, `user` → `UserTarget`, `product` → `ProductTarget`, `webhook_subscription` → `WebhookTarget`.
  - A parameterized test checks each registered type resolves to `{ name, params: { id } }`.
  - Tests use `toBeUndefined` for these cases:
    - a type with no page (`api_key`);
    - a type no enabled module declared (registry reset with `registerAuditTargets({})`);
    - a route the router doesn't have;
    - a missing target type or id (called with no arguments, or with only the type).
- `describe('shortTargetId')`:
  - A record id shows its last eight characters (`'6adc83737c230dfde46df72f'` → `'e46df72f'`).
  - A short language tag (`'es'`) is returned whole.
  - A 64-character digest shows its first eight characters.

## Relationships
- Tests `auditTargetLocation` and `shortTargetId` from `src/modules/observability/audit-target.ts`.
- Also imports `registerAuditTargets` from `@/kernel/record-routes.ts` to set up the type-to-route registry that `auditTargetLocation` reads. The spec relies on this registry rather than on the owning modules' own declarations.

## Notes
- The registry is re-registered in `beforeEach`, so the `registerAuditTargets({})` call in one test is undone for the next.
- The registration in `beforeEach` is a stand-in for what the owning modules declare. Their own specs are stated to verify those declarations.
- The `shortTargetId` tests suggest the shortening rule depends on the id's shape: long ids show the tail, digests show the head, and short tags stay whole. The exact rule lives in `audit-target.ts`.
