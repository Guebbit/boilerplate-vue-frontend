---
source: tests/unit/infrastructure/utils/errors.spec.ts
source_sha256: 121aef2f14260bf29c44c1fafa5f67ad5f4de147e7b3462a1ac0066e87c7011b
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-24T23:30:55.255896+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/infrastructure/utils/errors.spec.ts

## Purpose
Vitest unit tests for the error helpers in `src/infrastructure/utils/errors.ts`. They cover how user-facing error messages are derived and reported, and how HTTP/transport errors are classified (transport failure, gateway failure, unknown outcome, precondition failed, absence, error codes).

## Key elements
- **Setup**: `beforeAll(() => loadLocale('en'))` loads the English dictionary, because the fallback message is translated copy. Assertions compare against `enMessages['api-errors'].unknown`. `src/infrastructure/observability/store.ts` is mocked so `useObservabilityStore().captureException` is a `vi.fn()`. The real one is a no-op until Faro connects, so reporting assertions would pass vacuously against it.
- **`notifyErrorMessages`**: Passes the message to the `addMessage` callback for strings, `Error` instances, and objects with a string `message`. Falls back to the generic "unknown" message for unrecognized values (`42`, `null`), empty strings, empty `Error` messages, empty `message` properties, and non-string `message` properties. `null` must not throw. The original value, not the derived message, is always sent to `captureException`, including on the fallback path.
- **`isTransportFailure`**: True when there is no answer from the server, meaning no envelope, a non-object, or a missing, non-numeric or `0` status. False for answered statuses such as 400, 401, 404, 422, 500 and 503. The reason is that the server's answers are already recorded in Umami, so the browser should not report them again.
- **`isOutcomeUnknown`**: True only for status 409 with an `errors` entry whose code is `IDEMPOTENCY_OUTCOME_UNKNOWN`. False for other 409 codes, a 409 with no errors, a 500, status 0, and `undefined`.
- **`hasErrorCode`**: True if any entry in `errors` has one of the given codes. False for different codes, missing or non-array `errors`, entries with no `code`, status 0, and `undefined`.
- **`isGatewayFailure`**: True for 5xx answers that lack the API's own occurrence id (`instance`), such as 502, 504 and 503 with a synthesized problem. False for a 500 carrying `instance`, a 4xx, status 0, and `undefined`.
- **`absentIs(error, ...statuses)`**: True only when the error's status is one of the named statuses. Transport failures and calls with no statuses return false.
- **`rethrowUnlessAbsent(error, ...statuses)`**: Returns quietly for an absence status. Otherwise it rethrows the original value unchanged, including transport failures.
- **`isPreconditionFailed`**: True for status 412 and false for other 4xx such as 409 and 422. The visible tests stop partway through this block.
- Also imported: `isRetryableFailure`. Its tests fall outside the visible part of the file.

## Relationships
The file has no dependency-graph neighbors. It imports the helpers from `src/infrastructure/utils/errors.ts` (via the `@` alias), `loadLocale` from the i18n module, and the English locale dictionary. It stubs the observability store and uses Pinia (`createPinia`, `setActivePinia`) in the `notifyErrorMessages` block. A comment refers to the HTTP interceptor `onResponseReject`, which writes `status: 0` for transport failures.

## Notes
- Comments say a numeric `status: 0` must count as a transport failure. Every rejection this app produces carries a number, so a check for whether `status` is present would never report one.
- The "absent" helpers exist so an outage is never shown as empty data. The comments' example is an empty cart rendered instead of an error.
- The empty-string, `null` and non-string `message` cases each protect a separate guard in the implementation. Keep each as its own test.
- Several suites use `it.each` tables to cover input shapes.
