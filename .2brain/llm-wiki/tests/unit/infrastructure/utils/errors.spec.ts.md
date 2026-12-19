---
source: tests/unit/infrastructure/utils/errors.spec.ts
source_sha256: 121aef2f14260bf29c44c1fafa5f67ad5f4de147e7b3462a1ac0066e87c7011b
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-19T06:40:32.335236+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/infrastructure/utils/errors.spec.ts

## Purpose
Vitest unit tests for the error helpers in `src/infrastructure/utils/errors.ts`. They cover how errors become user-facing messages, and how API and transport errors are classified so callers can decide whether to retry, reload, treat the result as absence, or report it to analytics.

## Key elements
- **Setup**: `beforeAll` loads the `en` locale with `loadLocale`. The fallback text is translated copy, so without the dictionary the tests would compare against a raw key. Expected fallback text is read from `enMessages['api-errors'].unknown`.
- **Observability mock**: `vi.mock` replaces `useObservabilityStore` with a stub that exposes `captureExceptionMock`. The real `captureException` is a no-op until Faro connects, so assertions about reporting would otherwise pass vacuously. A fresh Pinia is set up before each `notifyErrorMessages` test.
- **`notifyErrorMessages`**:
  - Shows string messages, `Error.message`, and `{ message }` objects.
  - Falls back to the generic message for non-recognized values: numbers, `null` (without throwing), empty strings, empty `Error` messages, empty `message` properties, and non-string `message` values.
  - Always reports the original value to observability (`captureException`), including when the message could not be derived.
- **`isTransportFailure`**: True when there is no usable numeric status. This covers `undefined`, `null`, strings, numbers, envelopes with no status, and string or null statuses. A numeric `status: 0` also counts as a transport failure. Answered statuses such as 400, 401, 404, 422, 500 and 503 are not.
- **`isOutcomeUnknown`**: True only for a 409 carrying the `IDEMPOTENCY_OUTCOME_UNKNOWN` error code. It is false for other 409 codes, a 500, a 409 with no errors, status 0, and `undefined`.
- **`hasErrorCode`**: Matches any of the given codes in the `errors` list. It is false for missing or non-array `errors`, entries with no `code`, status 0, and `undefined`.
- **`isGatewayFailure`**: True for 502, 504 and 503 answers that have no `instance` occurrence id, meaning the API did not write them. It is false for a 500 carrying an `instance` URN, a 4xx, status 0, and `undefined`.
- **`absentIs`**: True when the error's status is one of the named statuses. It is always false for transport failures and when no statuses are named.
- **`rethrowUnlessAbsent`**: Returns quietly for named absence statuses. Otherwise it rethrows the original value unchanged, including transport failures.
- **`isPreconditionFailed`**: Tested for a 412 answer, with 409 and 422 as negative cases.
- **Imported but not shown**: `isRetryableFailure` is imported, but the visible part of the file contains no tests for it.

## Relationships
This file has no dependency-graph neighbors. It imports the module under test, an observability store that it mocks, and the i18n loader and English locale dictionary, but none of these are tracked as graph neighbors. Comments also mention an HTTP interceptor (`onResponseReject`) that writes `status: 0`, and the stores that call `rethrowUnlessAbsent`. Neither is imported.

## Notes
- The classifiers encode the rule that anything the server answered is already recorded in the shared Umami website. Only "no answer at all" is reported from the browser, so an answered error is not recorded twice.
- A transport failure must never read as "absence", so an outage cannot render as an empty state. `absentIs` and `rethrowUnlessAbsent` are tested specifically for this.
- Each falsy-message shape has its own test case so that dropping any single guard (`&& error`, `&& error.message`) fails a test.
- The empty `new Error('')` case carries an `eslint-disable` for `unicorn/error-message`, because the empty message is the input under test.
