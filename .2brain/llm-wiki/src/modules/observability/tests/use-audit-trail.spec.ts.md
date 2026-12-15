---
source: src/modules/observability/tests/use-audit-trail.spec.ts
source_sha256: a92e3af2a2a0a7b0944df28bb2259452afda694da80725c16cdc72558bb37d10
context_sha256: c9e54bd55bec54f40e62aeceaa7eb7a1f8a8d6f49ba5eb475148d6a8990e9fd8
generated_at: 2026-12-14T11:07:18.128977+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/observability/tests/use-audit-trail.spec.ts

## Purpose
Vitest unit tests for the `useAuditTrail` composable, the fetcher that `AdminAuditTab.vue` uses for its three audit surfaces. The tests pin which contract call each `endpoint` reaches, how filters are mapped onto the request, how the response envelope is split, and that a failed call degrades to `error` state instead of rejecting.

## Key elements
- **`vi.mock('@api', …)`**: replaces `listObservabilityAuditEntries` (platform) and `listAuditEntries` (tenant) with `vi.fn` stubs. Each resolves with a contract-valid response built by `contractResponse` from the matching `schemas.*Response`.
- **`meta()`**: builds a one-page `PaginationMeta` (page 1, pageSize 50, totalItems 1, totalPages 1).
- **`EVENT_ITEM` / `ENTRY_ITEM`**: `AuditEntryItem` fixtures. Both are `AuditEntryItem`, but only the tenant one carries `targetType` and `targetId`.
- **`apiFailure(status, message)`**: wraps `aProblem` with a single `STUB_ERROR` entry to simulate a rejected API call.
- **`describe('… platform endpoint')`**:
  - Calls only `listObservabilityAuditEntries`.
  - Checks that `entries`, `total` and `pages` come from the envelope.
  - Checks that `target` and `credential` are never sent.
  - Checks that `actor`, `action`, `outcome`, `since`, `until`, `page` and `pageSize` are passed through under their contract names.
  - Checks that a timezone-less `datetime-local` `since` becomes an ISO instant.
  - Checks that a rejected call leaves `entries` as `[]`, `total` and `pages` as 0, and `error` set to the problem's message.
- **`describe('… tenant endpoint')`**:
  - Calls only `listAuditEntries`.
  - Checks that `target` and `actor` are sent.
  - Checks that an empty `target` or `credential` becomes `undefined`.
  - Checks that `credential` is sent when set.
- **`it.each(['platform','tenant'])`**: checks that `until` is converted from `datetime-local` to an ISO instant on both trails. It sits inside the platform `describe` block but exercises both endpoints.

## Relationships
- **`src/modules/observability/composables/use-audit-trail.ts`**: the unit under test. Its `useAuditTrail(endpoint)` returns `entries`, `total`, `pages`, `error` and `fetchPage`.
- **`tests/support/unit/orval-fixture-schema.ts`**: provides `contractResponse`, which builds mock API responses validated against the generated schemas from `@api/schemas`.
- **`tests/support/unit/fixtures.ts`**: provides `aProblem`, used to build the rejection value.
- **`@api` / `@api/schemas`**: the generated API client and its response schemas. The client is mocked and the schemas are used for fixtures. Types come from `AuditEntryItem`.

## Notes
- `beforeEach` runs `vi.clearAllMocks()`. A one-off failure is set with `mockRejectedValueOnce`, so it does not leak into later tests.
- The tests return promises (`.then`) instead of using `async`/`await`.
- The `eslint-disable` comments on the `expect.not.objectContaining({ … expect.anything() })` assertions are there because Vitest types `expect.anything()` as `any`.
- The `EVENT_ITEM` doc comment calls it a "platform-trail row", but its type and shape are the same as the tenant row apart from the missing target fields.
