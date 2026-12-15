---
source: src/modules/observability/tests/use-admin-observability.spec.ts
source_sha256: 0db017207301cc248e9126b2ac7a13c0c76b92e48350696db91d4f1e2614bc41
context_sha256: f25d06597ea2e6bbc1b9ba01fa014060f81df1dffa84d6256dd351d4a3833e4d
generated_at: 2026-12-14T11:07:02.361686+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/observability/tests/use-admin-observability.spec.ts

## Purpose
Unit tests for the `useAdminObservability` composable that backs the Admin dashboard. The two endpoints are mocked at `@api`, so the tests cover composition: each fetcher writes only its own slice of state, and a failing endpoint shows an error message while the other panel still renders. Audit-trail behaviour is covered separately in `use-audit-trail.spec.ts`. Loading/error bookkeeping belongs to `useAsyncAction` and is tested in `tests/unit/infrastructure/utils/errors.spec.ts`. This file asserts only the fallback messages the composable configures.

## Key elements
- `HEALTH` / `METRICS`: fixtures typed as `ObservabilityHealth` and `ObservabilityMetricsSummary`. A required field added to the contract becomes a compile error here. `METRICS.figures` includes one entry with a `value` and one without.
- `vi.mock('@api', ...)`: replaces `getObservabilityHealth` and `getObservabilityMetricsOverview` with `vi.fn` mocks. Each resolves a `contractResponse(...)` built from the matching `schemas.Get…Response` schema.
- `apiFailure(status, message)`: builds a rejection with `aProblem(status, [{ code: 'STUB_ERROR', message }])`. This mimics the plain-object envelope `onResponseReject` produces, never an `Error`.
- Test groups:
  - **initial state**: `health` and `metrics` are undefined, both `loading*` flags are false, and both `error*` values are undefined.
  - **fetchHealth**: unwraps the response body into `health`. `loadingHealth` is true while the call is in flight. A failure puts the API's message in `errorHealth`, leaves `health` and `errorMetrics` untouched, and `fetchHealth()` still resolves.
  - **fetchMetrics**: unwraps the response body into `metrics`. A rejection with no readable message (`{ status: 0 }`) yields the fallback `'admin-page.error-load-metrics'`.
  - **fetchAll**: loads both panels with one call each. Both loading flags are true immediately, so the calls start together. When the metrics endpoint fails, `errorMetrics` holds the API's message and `health` is still populated.

## Relationships
- `../composables/use-admin-observability`: the unit under test, which provides `useAdminObservability`.
- `tests/support/unit/orval-fixture-schema.ts`: provides `contractResponse`, used to build mock responses from the generated schemas.
- `tests/support/unit/fixtures.ts`: provides `aProblem`, used to build rejection payloads.
- `@api` and `@api/schemas`: the generated client is mocked, and its types and response schemas are used for the fixtures.

## Notes
- Rejections are plain objects on purpose. A composable that reads messages via `instanceof Error` would pass with an `Error` while showing the fallback to real users.
- Only the metrics fallback is tested. There is no health fallback test.
- `vi.clearAllMocks()` runs in `beforeEach`. The `mockRejectedValueOnce` overrides apply to one call only.
