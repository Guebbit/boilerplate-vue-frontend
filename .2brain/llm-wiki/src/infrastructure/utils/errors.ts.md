---
source: src/infrastructure/utils/errors.ts
source_sha256: 8dee6cd2878a632bbe1d207877f613b82ed8ccd5a6dd74b0a5a76a75932b0c02
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-14T08:13:33.069825+00:00
model: claude-code:claude-sonnet-5-5
---

# src/infrastructure/utils/errors.ts

## Purpose
Shared error-handling helpers for API failures. It binds the app's fallback wording to the toolkit's message extractor, classifies rejections (transport failure vs. answered by the API), and provides idempotency-related predicates. It also contains `notifyErrorMessages`, the toast+Faro pair that ambient failures (list refreshes, background polls) call. Blocked workflows (save, delete, lookup) use `useBlockingError` instead, which relies on `getErrorMessage`.

## Key elements
- `getErrorMessage(error, fallback?)`: returns the API's own sentence first (`errors[0].message`, then `detail`, never `title`), then falls back to the toolkit's `extractErrorMessage`. The default fallback is `translate('api-errors.unknown')`. It is also usable as the `resolveError` for a `useAsyncAction` read.
- `isAnswered(error)`: type guard. True when the error is an object with a numeric `status` other than `0`. `onResponseReject` writes `status: 0` only when no response arrived.
- `isTransportFailure(error)`: true when no response was received. Only these failures are reported to analytics, because the server already records the ones it answered.
- `absentIs(error, ...statuses)`: true when the API answered with one of the given statuses, e.g. `404` meaning "nothing there".
- `isRetryableFailure(error)`: true for a transport failure or a 5xx. These are safe to retry under the same idempotency key.
- `keepsIdempotencyKey(error)`: true for a transport failure or `409 IDEMPOTENCY_IN_FLIGHT`. Any other answer, a 5xx included, is final for that key.
- `isGatewayFailure(error)`: true for a 5xx whose envelope has no string `instance`, meaning a gateway or proxy answered rather than the API.
- `isOutcomeUnknown(error)`: true for `409 IDEMPOTENCY_OUTCOME_UNKNOWN`.
- `hasErrorCode(error, ...codes)`: true when any `errors[].code` in an answered envelope matches one of the given codes.
- `rethrowUnlessAbsent(error, ...statuses)`: lets an "absent" answer through and rethrows anything else. It exists so stores don't lose the `throw` half of the rule.
- `notifyErrorMessages`: the toast+Faro helper for ambient failures. It is described in the module header, but its definition is not visible in the portion of the file shown here.

Internal helpers: `firstApiMessage`, `firstErrorCode`, and the `AnsweredRejection` interface (`status`, `errors?`, `instance?`).

## Relationships
- This file has no graph neighbors; it is a leaf module.
- Imports `extractErrorMessage` from `@guebbit/js-toolkit`.
- Imports `ERROR_CODES` from `@api/error-codes` (`IDEMPOTENCY_IN_FLIGHT`, `IDEMPOTENCY_OUTCOME_UNKNOWN`).
- Also imports `useObservabilityStore` and `translate` (from `@/i18n`).

## Notes
- The predicates take `unknown` and rely on `isAnswered` to prove `status` is a number, so they need no casts.
- `isRetryableFailure` and `keepsIdempotencyKey` differ on purpose: a 5xx is retryable, but resending the same key after one only replays the stored failure.
- `isGatewayFailure` relies on `instance`, which the API's own problems always carry. A real app 500 without a minted request id reads as a gateway failure, which costs one replay.
- The toolkit's extractor returns an empty string when it finds nothing readable. The app-specific fallback wording is chosen here for that reason.
- The reject envelope that these helpers read (`status`, `errors`, `instance`) is built by `onResponseReject`.
