---
source: tests/unit/infrastructure/http/envelope.spec.ts
generated_at: 2026-12-14T12:18:27.692201+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/infrastructure/http/envelope.spec.ts

## Purpose
Vitest unit tests for the problem-details readers in `src/infrastructure/http/envelope.ts`. These readers pull structured API error data (the `{ errors }` list) out of rejection values. Each case is written to mirror a real response shape, such as the envelope built by `onResponseReject`, rather than an arbitrary input that happens to pass.

## Key elements
- **`getFirstApiError` tests**
  - Reads the first error from a reject envelope, e.g. `REAUTH_REQUIRED`, which `step-up.ts` consumes.
  - Parses a body that arrives as a JSON string, as with a `responseType: 'text'` request such as the orders CSV export. Non-JSON text returns `undefined`.
  - Passes `details` through untouched, e.g. `details.retryAfter` on a 429.
  - Returns `undefined` for an empty `errors` array, a missing or non-array `errors`, a non-object entry, and non-object rejections (`undefined`, `null`, a plain string).
- **`tooSoon(code, retryAfter)`** is a local helper. It builds a 429 problem through `aProblem`, with `details: { retryAfter }`.
- **`getRetryAfter` tests**
  - Returns the seconds for the named code (`RATE_LIMITED`).
  - Returns `undefined` when the code differs (`CONFLICT`), when `retryAfter` is a string (`'42'`), or when given a plain `Error`.
- **`getRateLimitPolicy` tests**
  - Reads `details.policy` (e.g. `'mfa-challenge'`). This tells a spent budget apart from the account lock.
  - Returns `undefined` when there is no policy or the input is an `Error`.
- **`getRateLimitWait` tests**
  - Returns the wait only for a `RATE_LIMITED` refusal. It returns `undefined` for other codes such as `CONFLICT`.

## Relationships
- Imports `aProblem` from `tests/support/unit/fixtures.ts` to build 429 problem responses (status plus an errors list).
- Exercises `getFirstApiError`, `getRateLimitPolicy`, `getRateLimitWait` and `getRetryAfter` from `src/infrastructure/http/envelope.ts`, which is not a graph neighbor.

## Notes
- The tests check that readers never index into `errors` without a guard. An empty array is legal at the type level because the contract gives no length guarantee.
- A numeric string for `retryAfter` is rejected; only a real number counts.
