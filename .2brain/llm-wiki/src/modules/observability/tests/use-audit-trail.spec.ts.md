---
source: src/modules/observability/tests/use-audit-trail.spec.ts
source_sha256: a92e3af2a2a0a7b0944df28bb2259452afda694da80725c16cdc72558bb37d10
context_sha256: 71d4d1e824c460360492a3b5eb264fe5f57376a216f9dbc84862a4126d49c288
generated_at: 2026-12-19T06:21:42.990677+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/observability/tests/use-audit-trail.spec.ts

## Purpose
Vitest unit tests for the `useAuditTrail` composable. `AdminAuditTab.vue` uses it to fetch all three audit surfaces. The tests pin four behaviours:
- Which API call each `endpoint` reaches.
- How `target` and `credential` filters are routed.
- How the response envelope is split into rows, total and pages.
- A failed call degrades to `error` instead of rejecting.

## Key elements
- **`vi.mock('@api', ...)`** replaces `listObservabilityAuditEntries` (platform) and `listAuditEntries` (tenant). Each default resolves to a `contractResponse(...)` built from the generated Orval response schema, with `meta()` supplying pagination.
- **`EVENT_ITEM` / `ENTRY_ITEM`** are `AuditEntryItem` fixtures for the platform and tenant trails. Only `ENTRY_ITEM` carries `targetType` and `targetId`.
- **`apiFailure(status, message)`** builds a rejection with `aProblem(status, [{ code: 'STUB_ERROR', message }])`.
- **`describe('useAuditTrail — platform endpoint')`** checks that:
  - Only the platform call is made, and `entries`, `total` and `pages` are populated.
  - `target` and `credential` are never sent.
  - Every other filter (`actor`, `action`, `outcome`, `since`, `until`, `page`, `pageSize`) passes through under its contract name.
  - A timezone-less `datetime-local` value for `since` or `until` becomes a real ISO string via `new Date(...).toISOString()`. The `until` case runs for both endpoints with `it.each`.
  - A rejected call leaves `entries` as `[]`, `total` and `pages` as `0`, and sets `error` to the failure message.
- **`describe('useAuditTrail — tenant endpoint')`** checks that:
  - Only the tenant call is made, and the envelope is split the same way.
  - `target` is sent alongside `actor`.
  - An empty `target` or `credential` becomes `undefined`.
  - A set `credential` is sent.

## Relationships
- Tests `useAuditTrail` from `src/modules/observability/composables/use-audit-trail.ts`, using the `fetchPage`, `entries`, `total`, `pages` and `error` members.
- Imports `contractResponse` from `tests/support/unit/orval-fixture-schema.ts` to build mock responses that match the generated contract response schemas for the two list calls.
- Imports `aProblem` from `tests/support/unit/fixtures.ts` to build error envelopes.
- `scripts/mutation/ci/merge.ts` is a graph neighbor, but this file has no visible interaction with it.

## Notes
- `entries`, `total` and `pages` are asserted as values read from the envelope. The module doc says they are not separately tracked state that could disagree.
- `vi.clearAllMocks()` runs in `beforeEach`. Failure tests use `mockRejectedValueOnce`, so they don't leak into other tests.
- Tests return promises (`.then`) instead of using `async/await`.
- The `expect.anything()` negative assertions carry an `eslint-disable` comment for `no-unsafe-assignment`, because Vitest types that matcher as `any`.
- The `datetime-local` conversion test exists because the contract's `since` schema rejects values with no `Z` or offset.
