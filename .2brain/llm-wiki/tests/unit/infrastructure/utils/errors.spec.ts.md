---
source: tests/unit/infrastructure/utils/errors.spec.ts
generated_at: 2026-12-19T04:43:18.903163+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/infrastructure/utils/errors.spec.ts

## Purpose
Vitest unit tests for the error helpers in `src/infrastructure/utils/errors.ts`. They cover how errors become user-facing messages and telemetry reports. They also cover the classifiers that decide whether a failure is a transport failure, a gateway failure, an unknown outcome or a precondition failure, and the "absence" helpers that stores use.

## Key elements
- **Setup**
  - `beforeAll(() => loadLocale('en'))` loads the English dictionary. The fallback message is translated copy, so without it assertions would compare against raw keys.
  - `captureExceptionMock` replaces `useObservabilityStore().captureException` through `vi.mock` of the observability store module (`src/infrastructure/observability/store.ts`). The real method is a no-op until Faro connects, so tests against it would pass vacuously.
- **`notifyErrorMessages`**
  - A string, an `Error` and an object with a string `message` are passed to `addMessage` as-is.
  - These fall back to `enMessages['api-errors'].unknown`: `42`, `''`, `new Error('')`, `{ message: '' }`, `{ message: { nested: true } }` and `null`. The `null` case must not throw.
  - The original value, not the derived message, is sent to `captureException`. This also happens on the fallback path.
  - Each test calls `setActivePinia(createPinia())` and `vi.clearAllMocks()` first.
- **`isTransportFailure`**
  - Returns `true` for `undefined`, `null`, strings, numbers, envelopes without a numeric status, and `{ status: 0 }`.
  - Returns `false` for answered statuses (400, 401, 404, 422, 500, 503).
- **`isOutcomeUnknown`**
  - Returns `true` only for a 409 whose errors include the code `IDEMPOTENCY_OUTCOME_UNKNOWN`.
  - Returns `false` for other 409 codes, a 500, a 409 with no errors, status 0 and `undefined`.
- **`hasErrorCode`**
  - Matches any one of several codes among an envelope's `errors`.
  - Returns `false` for missing or non-list `errors`, entries with no `code`, status 0 and `undefined`.
- **`isGatewayFailure`**
  - Returns `true` for 502, 504 and 503 responses that have no `instance` occurrence id.
  - Returns `false` for a 500 carrying an `instance` URN, a 422, status 0 and `undefined`.
- **`absentIs(error, ...statuses)`**
  - Returns `true` only when the error's status is one of the named statuses.
  - Returns `false` for transport failures and when no status is named.
- **`rethrowUnlessAbsent`**
  - Returns quietly for the named absence statuses.
  - Otherwise it rethrows the original value unchanged, including transport failures.
- **`isPreconditionFailed`**
  - Tested for `{ status: 412 }` being `true`, and for other 4xx statuses such as 409 and 422 being treated differently.
  - The visible portion of the file ends partway through this suite.

## Relationships
- The graph lists no neighbors, so this file has no tracked dependency-graph links.
- It imports the helpers under test from `src/infrastructure/utils/errors.ts`.
- It uses `loadLocale` from the `@/i18n` module and the `en.json` locale file to load and read the expected fallback text.
- It mocks the observability store module.
- It uses Pinia (`createPinia`, `setActivePinia`).
- Comments refer to the HTTP interceptors' `onResponseReject`, which writes `status: 0` for offline, timeout, CORS and cancelled requests.

## Notes
- The classifier tests encode a policy. Server-answered errors are already recorded in the shared Umami website, so the browser reports only "no answer at all" to avoid duplicate rows.
- `absentIs` and `rethrowUnlessAbsent` must never treat a dropped connection as "nothing there". Otherwise an outage would render as an empty state instead of an error.
- Each falsy-message guard in `notifyErrorMessages` has its own test case, because the guards are easy to drop unnoticed in review.
- `it.each` tables are used heavily for the classifiers.
