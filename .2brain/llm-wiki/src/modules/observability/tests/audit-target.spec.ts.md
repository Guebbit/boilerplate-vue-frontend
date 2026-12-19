---
source: src/modules/observability/tests/audit-target.spec.ts
generated_at: 2026-12-19T06:21:28.917051+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/observability/tests/audit-target.spec.ts

## Purpose
Vitest spec for `auditTargetLocation` and `shortTargetId` from `src/modules/observability/audit-target.ts`. It pins down which audit targets link to a detail page (types with a registered detail route, in a build that ships that route) and how target IDs are shortened for display.

## Key elements
- **`routerWith(...names)`**: test helper. It returns a fake router whose `hasRoute(name)` is true only for the names given.
- **`describe('auditTargetLocation')`**:
  - `beforeEach` calls `registerAuditTargets` with the mapping `order→OrderTarget`, `user→UserTarget`, `product→ProductTarget` and `webhook_subscription→WebhookTarget`. The comment says the owning modules' own specs prove these declarations.
  - A parameterized test checks that each registered type resolves to `{ name, params: { id } }` when the router has that route.
  - Tests assert `toBeUndefined()` in four cases:
    - a type with no page (`api_key`);
    - a type no enabled module registered (after `registerAuditTargets({})`);
    - a build without the route (empty router);
    - a row with no target, meaning the type or the id is missing.
- **`describe('shortTargetId')`**:
  - A 24-character record id shortens to its last 8 characters (`'6adc83737c230dfde46df72f'` → `'e46df72f'`).
  - A short language tag such as `'es'` is returned whole.
  - A 64-character digest shortens to its first 8 characters.

## Relationships
- Tests `auditTargetLocation` and `shortTargetId` in `src/modules/observability/audit-target.ts`, its only graph neighbor.
- Calls `registerAuditTargets` (imported from `@/kernel/record-routes.ts`) to set up the type-to-route-name mapping. This mapping is global state, so the spec re-registers it before each test.

## Notes
- A target is linkable only if both conditions hold: the type is registered and the router has the route.
- `shortTargetId` has no single rule. The tests show last-8 for a record id, the whole value for a short tag, and first-8 for a 64-character digest. The spec's own comment says this matches how log lines start.
