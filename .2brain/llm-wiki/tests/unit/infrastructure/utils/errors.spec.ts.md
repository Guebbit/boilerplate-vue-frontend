---
source: tests/unit/infrastructure/utils/errors.spec.ts
generated_at: 2026-12-14T09:08:35.787694+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/infrastructure/utils/errors.spec.ts

## Purpose
Vitest unit tests for the error helpers in `src/infrastructure/utils/errors.ts` (imported as `@/infrastructure/utils/errors.ts`). They cover how errors become user-facing messages, how HTTP/transport failures are classified, and how "absence" is told apart from a real failure.

## Key elements
- **`notifyErrorMessages` suite**
  - Passes a string, an `Error` message, or an error-like `message` to the `addMessage` callback.
  - Falls back to the `api-errors.unknown` entry of the English locale for every other shape: unrecognized values, empty strings, empty `Error` messages, empty or non-string `message`, and `null` (which must not throw).
  - Reports the *original* value, not the derived message, to the observability store's `captureException`, including on the fallback path.
- **`isTransportFailure`**: true when there is no usable numeric `status` (undefined, null, strings, a missing or non-numeric status). It is also true for `status: 0`, which the HTTP interceptor's `onResponseReject` writes for offline, timeout, CORS and cancel. False for answered statuses such as 400, 401, 404, 422, 500 and 503.
- **`isOutcomeUnknown`**: true only for a 409 carrying the error code `IDEMPOTENCY_OUTCOME_UNKNOWN`. False for other 409 codes, a 500, a 409 with no errors, `status: 0`, and no envelope.
- **`hasErrorCode`**: true if any entry in `errors[]` matches any of the given codes. False when `errors` is absent or not a list, an entry has no `code`, or the error is a transport failure.
- **`isGatewayFailure`**: true for 502, 504 and 503 answers that lack the API's occurrence `instance` id (the API did not write them). False for a 500 carrying `instance`, a 4xx, `status: 0`, and undefined.
- **`absentIs`**: true only when `status` matches one of the statuses the caller names. It rejects unnamed statuses, every transport-failure shape, and calls that name no status.
- **`rethrowUnlessAbsent`**: returns quietly for a named absence status. Otherwise it rethrows the original, unchanged value, including transport failures.
- **`isPreconditionFailed`**: tested for a 412 answer (true) and other 4xx statuses. `isRetryableFailure` is imported, but its tests are not in the visible portion of the file.

## Relationships
- This file has no dependency-graph neighbors; the links below are import and mock references only.
- Imports the helpers under test from the errors utility module.
- Mocks `useObservabilityStore` from the observability store module with a `captureException` spy. The real implementation is a deliberate no-op until Faro connects, so unmocked assertions would pass vacuously.
- Uses `loadLocale` from `@/i18n` and the English locale JSON so the fallback text is the translated copy rather than a raw key.
- Uses Pinia (`createPinia`/`setActivePinia`) in the `notifyErrorMessages` suite, reset in `beforeEach`.

## Notes
- `beforeAll(() => loadLocale('en'))` is required. Without it, fallback assertions would compare against raw keys.
- Each falsy-message shape has its own test, because the individual `&& error` / `&& error.message` guards are easy to drop unnoticed.
- The classifier comments say the browser must not re-report what the server already answered, since both repos write into one Umami website. "No answer at all" is the only case the client owns.
- `absentIs` must never treat a dropped connection as absence, or an outage would render as an empty state. `rethrowUnlessAbsent` is asserted as carefully as the absence case for the same reason.
