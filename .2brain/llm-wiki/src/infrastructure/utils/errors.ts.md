---
source: src/infrastructure/utils/errors.ts
source_sha256: 5ff5b969dc46130856a2ec261ab44cef92283f6022653b355b169a03ee6d0451
context_sha256: 157b351dd5312718dd3e3cc86af49675cbb20e45d8c0b1e2f96fe78fdae6540d
generated_at: 2026-12-29T05:53:36.246432+00:00
model: claude-code:claude-sonnet-5-5
---

# src/infrastructure/utils/errors.ts

## Purpose
Shared error-handling helpers for API failures. It binds the app's fallback wording to the toolkit's message extractor and classifies rejections as transport failures or answered ones. It also holds `notifyErrorMessages`, the toast plus Faro pair that ambient failures (list refreshes, background polls) call. Blocked workflows (save, delete, lookup) use `useBlockingError` instead. That hook reuses `getErrorMessage` but keeps the error local and renders it through `InlineErrorAlert`. `docs/understand/request-flow.md` says which one to use at a given call site.

## Key elements
- `getErrorMessage(error, fallback?)` returns the first readable message. The API's own sentence comes first (`errors[0].message`, then `detail`, never `title`). After that it falls back to the toolkit's `extractErrorMessage`, then to the fallback, which defaults to `translate('api-errors.unknown')`. It is also used as the `resolveError` for `useAsyncAction` reads.
- `isAnswered(error)` is a type guard for a rejection with a numeric, non-zero `status`. `status: 0` marks "no response" in `onResponseReject`.
- `isTransportFailure(error)` is `!isAnswered`. Only these failures are reported to analytics, because the server already records answered ones.
- `absentIs(error, ...statuses)` is true when the API answered with one of the given statuses, such as 404 meaning "nothing there".
- `rethrowUnlessAbsent(error, ...statuses)` lets an "absent" answer through and rethrows anything else. Its body is cut off in the source I was given.
- `isRetryableFailure(error)` is true for a transport failure or a 5xx.
- `keepsIdempotencyKey(error)` is true for a transport failure or `409` with code `IDEMPOTENCY_IN_FLIGHT`. Any other answer, including a 5xx, is final for that key.
- `isGatewayFailure(error)` is true for a 5xx whose `instance` is not a string. That means a proxy or gateway answered, not the API.
- `isOutcomeUnknown(error)` is true for `409` with code `IDEMPOTENCY_OUTCOME_UNKNOWN`.
- `hasErrorCode(error, ...codes)` is true when any `errors[].code` in the envelope matches.
- `notifyErrorMessages` is documented in the module header. Its definition falls past the end of the content I was given.

## Relationships
- It imports `extractErrorMessage` from `@guebbit/js-toolkit`, `ERROR_CODES` from `@api/error-codes`, `useObservabilityStore` from `@/infrastructure/observability/store.ts`, and `translate` from `@/i18n`.
- It pairs with `use-blocking-error.ts`, which calls `getErrorMessage`.
- The observability composables `use-admin-observability.ts`, `use-audit-trail.ts` and `use-consultations.ts` are its neighbors in the dependency graph. Their specific usage isn't visible in the content shown.
- The envelope shape it reads comes from `onResponseReject` in `http/interceptors.ts`.

## Notes
- The helpers read `unknown` values defensively and avoid casts. `isAnswered` is the one place `status` is checked as a number.
- `isRetryableFailure` and `keepsIdempotencyKey` are intentionally different. A 5xx is retryable in general, but it does not keep the idempotency key, because the API stores and replays its answer for that key.
- `isGatewayFailure` relies on `instance` being present on every problem the API sends. A real app 500 with no minted request id is read as a gateway failure, which only costs one replay.
