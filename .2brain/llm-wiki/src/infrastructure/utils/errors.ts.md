---
source: src/infrastructure/utils/errors.ts
source_sha256: 5ff5b969dc46130856a2ec261ab44cef92283f6022653b355b169a03ee6d0451
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-29T05:08:58.685422+00:00
model: claude-code:claude-sonnet-5-5
---

# src/infrastructure/utils/errors.ts

## Purpose
Shared error-handling helpers for API failures. It binds the app's fallback wording to the toolkit's message extractor, classifies rejections (transport failure vs. answered by the API, idempotency and gateway cases), and provides `notifyErrorMessages`, the toast + Faro pair that ambient failures (list refreshes, background polls) call. Blocked workflows (save, delete, lookup) use `getErrorMessage` through `useBlockingError` instead. That pairing keeps the error local and renders it through `InlineErrorAlert`. See `docs/understand/request-flow.md` for choosing between them.

## Key elements
- `getErrorMessage(error, fallback?)`: returns the API's own sentence first, via the private `firstApiMessage`, which reads `errors[0].message`, then `detail`. It never reads `title`. If neither is present it falls back to the toolkit's `extractErrorMessage`. The default fallback is `translate('api-errors.unknown')`.
- `isAnswered(error)`: type guard for a rejection with a numeric `status` other than `0`. `AnsweredRejection` is the shape it narrows to (`status`, `errors?`, `instance?`).
- `isTransportFailure(error)`: `true` when no response arrived. These are the only failures reported to analytics, because the server already records any failure it answered.
- `absentIs(error, ...statuses)`: `true` when the API answered with one of the given statuses, e.g. a 404 that means "nothing there".
- `rethrowUnlessAbsent(error, ...statuses)`: lets an "absent" answer through and rethrows anything else. Stores share it so none of them drops the `throw`.
- `isRetryableFailure(error)`: `true` for a transport failure or a 5xx.
- `keepsIdempotencyKey(error)`: `true` for a transport failure, or a `409` whose first error code is `ERROR_CODES.IDEMPOTENCY_IN_FLIGHT`. Any other answer, a 5xx included, is final for that key.
- `isGatewayFailure(error)`: `true` for a 5xx whose `instance` is not a string. The API's own problem bodies carry `instance`, and the client's synthesized problems don't.
- `isOutcomeUnknown(error)`: `true` for a `409` with code `IDEMPOTENCY_OUTCOME_UNKNOWN`.
- `hasErrorCode(error, ...codes)`: `true` when any `errors[].code` in the envelope matches one of the codes.
- `notifyErrorMessages`: documented in the module header as the toast + Faro helper for ambient failures. Its definition is not in the visible part of the file.

## Relationships
- Imports `extractErrorMessage` from `@guebbit/js-toolkit`, `ERROR_CODES` from `@api/error-codes`, `useObservabilityStore` from `@/infrastructure/observability/store.ts`, and `translate` from `@/i18n`.
- `getErrorMessage` is exported for `useBlockingError` (`src/infrastructure/utils/use-blocking-error.ts`). It is also meant as the `resolveError` for `useAsyncAction` reads.
- The helpers read the reject envelope that `onResponseReject` (`http/interceptors.ts`) builds.

## Notes
- `onResponseReject` writes `status: 0` exactly when no response arrived. `isAnswered` relies on this.
- `isRetryableFailure` and `keepsIdempotencyKey` differ on purpose. A 5xx is retryable, but it does not keep the idempotency key, because the API stores and replays its answer for that key.
- `isGatewayFailure` can misread a real API 500 whose request id was never minted as a gateway failure. The documented cost is one extra replay.
- `isOutcomeUnknown` is not `IDEMPOTENCY_IN_FLIGHT`, so `keepsIdempotencyKey` is `false` for it. The next human-triggered attempt therefore goes out with a new key.
