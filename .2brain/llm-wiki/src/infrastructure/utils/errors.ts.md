---
source: src/infrastructure/utils/errors.ts
source_sha256: 8dee6cd2878a632bbe1d207877f613b82ed8ccd5a6dd74b0a5a76a75932b0c02
context_sha256: 157b351dd5312718dd3e3cc86af49675cbb20e45d8c0b1e2f96fe78fdae6540d
generated_at: 2026-12-14T10:01:34.026121+00:00
model: claude-code:claude-sonnet-5-5
---

# src/infrastructure/utils/errors.ts

## Purpose
Shared error-handling helpers for the app. It binds the app's fallback wording to the toolkit's `extractErrorMessage`, classifies rejected API calls (no reply vs. answered, retryable, idempotency-related), and provides `notifyErrorMessages`, the toast + Faro pair used for *ambient* failures such as list refreshes and background polls. Blocked workflows (save, delete, lookup) use `useBlockingError` instead, which reuses `getErrorMessage` but keeps the error local and renders it through `InlineErrorAlert`. `docs/understand/request-flow.md` explains which to use.

## Key elements
- `getErrorMessage(error, fallback?)`: returns the best message for an unknown caught value. The API's own sentence (`errors[0].message`, then `detail`) wins, then the toolkit's `extractErrorMessage`, then the fallback (default `translate('api-errors.unknown')`). Also usable as the `resolveError` for a `useAsyncAction` read.
- `isAnswered(error)`: type guard for a rejection with a numeric, non-zero `status` (`AnsweredRejection`). Every other helper reads `status` through it.
- `isTransportFailure(error)`: `true` when no response arrived (the `!isAnswered` case). Only these failures are reported to analytics, because the server already records answered ones.
- `absentIs(error, ...statuses)`: `true` when the API answered with one of the given statuses (e.g. 404 meaning "nothing there").
- `isRetryableFailure(error)`: `true` for a transport failure or a 5xx; the retry is the same attempt.
- `keepsIdempotencyKey(error)`: `true` for a transport failure or `409 IDEMPOTENCY_IN_FLIGHT`. Any other answer, including a 5xx, is final for that key.
- `isGatewayFailure(error)`: `true` for a 5xx without a string `instance`, meaning a gateway or proxy answered and the API did not.
- `isOutcomeUnknown(error)`: `true` for `409 IDEMPOTENCY_OUTCOME_UNKNOWN`.
- `hasErrorCode(error, ...codes)`: `true` when any `errors[].code` in the envelope matches one of the given codes.
- `rethrowUnlessAbsent(error, ...statuses)`: lets an absent-status answer through and rethrows everything else. Its body is cut off in the visible source.
- `notifyErrorMessages`: the toast + Faro reporter for ambient failures, described in the module header. Its definition is not visible in the provided source.

## Relationships
- Imports `extractErrorMessage` from `@guebbit/js-toolkit`, `ERROR_CODES` from `@api/error-codes` for the idempotency codes, and `translate` from `@/i18n`. It also imports `useObservabilityStore`.
- The observability composables `src/modules/observability/composables/use-admin-observability.ts`, `use-audit-trail.ts` and `use-consultations.ts` are its graph neighbors. The provided content shows no detail of how they use this file.

## Notes
- `isRetryableFailure` and `keepsIdempotencyKey` deliberately differ. A 5xx is retryable, but the API stores and replays it under the same key, so the key is not reused.
- `isGatewayFailure` relies on `instance` being present on every problem body the API sends. A real API 500 whose request id was never minted reads as a gateway failure, which costs one replay.
- The `title` field of a problem is never shown, since it is only the English status phrase.
- The toolkit returns an empty string when nothing is readable. Choosing fallback wording is left to this app.
- The helpers read the reject envelope that `onResponseReject` builds, where `status: 0` marks "no reply". `useBlockingError` is the other caller of `getErrorMessage`.
