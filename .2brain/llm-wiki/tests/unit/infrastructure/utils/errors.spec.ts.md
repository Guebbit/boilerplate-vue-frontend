---
source: tests/unit/infrastructure/utils/errors.spec.ts
generated_at: 2026-12-14T12:24:01.491620+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/infrastructure/utils/errors.spec.ts

## Purpose
Vitest unit tests for the error helpers in `src/infrastructure/utils/errors.ts`. They cover how errors are turned into user-facing messages, how they are reported to observability, and how HTTP/transport failures are classified (transport failure, unknown outcome, gateway failure, absence, precondition failure, and others).

## Key elements
- **Test setup**
  - `beforeAll(() => loadLocale('en'))` loads the English dictionary. The fallback copy is translated, so assertions compare against `enMessages['api-errors'].unknown` instead of a raw key.
  - `vi.mock` of the observability store module (`src/infrastructure/observability/store.ts`) replaces `useObservabilityStore` with a stub that exposes `captureExceptionMock`. The real `captureException` is a no-op until Faro connects, so reporting assertions would otherwise pass vacuously.
  - The `notifyErrorMessages` suite creates a fresh Pinia and clears the mocks in `beforeEach`.
- **`notifyErrorMessages`**
  - Shows string messages, `Error.message`, and an object's `message` string.
  - Falls back to the generic `api-errors.unknown` message for non-error values (`42`), empty strings, empty `Error` messages, empty `message` properties, non-string `message` values, and `null`. The `null` case must not throw.
  - Reports the original value, such as the `Error` instance or `42`, to `captureException`, not the derived message. It also reports when the message could not be derived.
- **`isTransportFailure`**
  - True for `undefined`, `null`, strings, numbers, envelopes with no status, envelopes with a non-numeric status, and `status: 0`.
  - False for answered statuses (400, 401, 404, 422, 500, 503).
  - The comments say the point is to avoid double-reporting to Umami, since both repos write to one Umami website and the server already records anything it answered. `status: 0` is what `onResponseReject` in `src/infrastructure/http/interceptors.ts` writes for offline, timeout, CORS or cancel.
- **`isOutcomeUnknown`**: true only for status 409 with an error code `IDEMPOTENCY_OUTCOME_UNKNOWN`. False for other 409 codes (including `IDEMPOTENCY_IN_FLIGHT`), a 500, a 409 without errors, `status: 0`, and `undefined`.
- **`hasErrorCode`**: true if any entry in `errors` has one of the given codes. False when `errors` is missing or not a list, an entry has no `code`, or the input is a lost connection or `undefined`.
- **`isGatewayFailure`**: true for 502, 504 and 503 answers that lack the API's own occurrence id. False for a 500 carrying an `instance` urn:uuid, a 4xx, `status: 0`, and `undefined`.
- **`absentIs`**: true when the status matches one of the named statuses. False for unnamed statuses, for transport failures however statuses are named, and when no status is named.
- **`rethrowUnlessAbsent`**: returns quietly when the status is a named absence status. Otherwise it rethrows the original value unchanged, including transport failures.
- **`isPreconditionFailed`**: tested for 412 being true. The visible tests also include non-412 statuses such as 409 and 422.

## Relationships
- This file has no dependency-graph neighbors.
- It imports and tests the helpers from the `@/infrastructure/utils/errors.ts` alias (source: `src/infrastructure/utils/errors.ts`).
- It mocks the observability store module (`useObservabilityStore`).
- It uses `loadLocale` from `@/i18n` and the English locale JSON for the expected fallback text.
- It uses Pinia (`createPinia`, `setActivePinia`).
- A comment mentions the HTTP interceptors as the source of `status: 0`. The file does not import them.

## Notes
- Many comments explain why a case exists. Examples are guards against showing empty or `[object Object]` messages to users, `typeof null === 'object'`, and an outage rendering as an empty cart.
- Several suites use `it.each` tables of falsy or malformed shapes, so each guard has its own case.
- The `rethrowUnlessAbsent` comment says three stores call it. Its value is the rethrow, because swallowing a 500 would show an empty state during an outage.
