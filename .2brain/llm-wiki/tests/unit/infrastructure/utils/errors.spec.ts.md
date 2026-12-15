---
source: tests/unit/infrastructure/utils/errors.spec.ts
generated_at: 2026-12-15T05:35:26.656831+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/infrastructure/utils/errors.spec.ts

## Purpose
Vitest unit tests for the error helpers in `src/infrastructure/utils/errors.ts` (imported as `@/infrastructure/utils/errors.ts`). They cover how errors become user-facing messages and how API/HTTP failures are classified (transport failure, gateway failure, unknown outcome, precondition failed, absence).

## Key elements
- **Setup**: `beforeAll(() => loadLocale('en'))` loads the English dictionary. The fallback message is translated copy, so without it assertions would compare against a raw key. Expected text comes from `enMessages['api-errors'].unknown`, taken from the English locale JSON.
- **Observability mock**: `vi.mock` replaces `useObservabilityStore` from the observability store module (`src/infrastructure/observability/store.ts`) with a stub whose `captureException` is `captureExceptionMock`. The real one is a no-op until Faro connects, so reporting assertions would otherwise pass vacuously. A fresh Pinia is set up in `beforeEach`.
- **`notifyErrorMessages`**: Passes the message through for strings, `Error` instances and `{ message }` objects. It falls back to the generic message for:
  - unrecognized values such as `42`;
  - empty strings and empty messages;
  - non-string `message` properties;
  - `null`, which must not throw.

  It also checks that the original error value, not the derived message, is sent to `captureException`, including on the fallback path.
- **`isTransportFailure`**: True when there is no answer. That covers `undefined`, `null`, strings, numbers, envelopes without a numeric `status`, and `status: 0`. False for answered statuses (400, 401, 404, 422, 500, 503).
- **`isOutcomeUnknown`**: True only for a 409 whose `errors` include `IDEMPOTENCY_OUTCOME_UNKNOWN`. False for other 409 codes, a 500, a 409 with no errors, `status: 0` and `undefined`.
- **`hasErrorCode`**: Matches any of the given codes among `errors[].code`. False when `errors` is missing, not a list, or has no `code`, and for lost connections or `undefined`.
- **`isGatewayFailure`**: True for 502, 503 and 504 envelopes with no occurrence id (`instance`), meaning the API did not write them. False for a 500 carrying `instance`, a 4xx, `status: 0` and `undefined`.
- **`absentIs(error, ...statuses)`**: True only when the error's status is one of the named statuses. It is false for transport failures and when no status is named.
- **`rethrowUnlessAbsent(error, ...statuses)`**: Returns quietly for the named statuses. Otherwise it rethrows the original value unchanged, including transport failures.
- **`isPreconditionFailed`**: Tests that 412 is true. The visible part of the file also checks other 4xx statuses such as 409 and 422, but the file is truncated there.
- `isRetryableFailure` is imported, but its tests are not in the visible part of the file.

## Relationships
- This file has no graph neighbors. It is a standalone spec that exercises the errors utility module through its imports.
- It imports `loadLocale` from `@/i18n`, the English locale JSON, `pinia` and `vitest`.

## Notes
- The comments say both repos write to one Umami website. The server already records any answered failure, so the browser must treat only "no answer at all" as its own, to avoid double-counting.
- A comment says the HTTP interceptor's `onResponseReject` writes `status: 0` for offline, timeout, CORS and cancel cases.
- A dropped connection must never read as absence. Otherwise an outage would render as an empty state, and `rethrowUnlessAbsent` is asserted as carefully as the absence case.
- Separate test cases cover each falsy message shape, because each guard (`&& error`, `&& error.message`) is easy to drop unnoticed.
- `it.each` tables carry most of the coverage.
