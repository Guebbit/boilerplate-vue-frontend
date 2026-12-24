---
source: tests/unit/infrastructure/http/envelope.spec.ts
source_sha256: 692df94b6924572c49bee30ad9d4a3eed42be423d7d00f1d441461d962618cbb
context_sha256: 60e89e60e846750cf5595663650392ffbc337b0f4ee259b49ab2b358d76dfdf3
generated_at: 2026-12-24T04:23:56.993013+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/infrastructure/http/envelope.spec.ts

## Purpose
Vitest unit tests for the problem-details readers in `src/infrastructure/http/envelope.ts`, which pull structured error data (the `{ errors: [...] }` list) out of rejected HTTP responses. Each case is tied to a real response shape (e.g. what `onResponseReject` produces) rather than an arbitrary input.

## Key elements
- **`getFirstApiError` tests**
  - Returns the first error from a reject envelope, for example `{ code: 'REAUTH_REQUIRED' }`.
  - Also parses a body delivered as a JSON string, as with `responseType: 'text'` requests such as the orders CSV export. Non-JSON strings give `undefined`.
  - Passes `details` through untouched, for example `details.retryAfter` on a 429.
  - Returns `undefined` for an empty `errors` array, a missing or non-array `errors`, a non-object entry, and non-object rejections (`undefined`, `null`, a plain string).
- **`tooSoon(code, retryAfter)`**: a local helper that builds a 429 problem with one error, using `aProblem`. Its `message` is `'Too soon'` and its `details.retryAfter` is the given value.
- **`getRetryAfter` tests**
  - Returns the seconds value only when the error code matches the requested code.
  - Returns `undefined` for a different code, a non-numeric value (`'42'`), or a plain `Error`.
- **`getRateLimitPolicy` tests**
  - Reads `details.policy`, for example `'mfa-challenge'`. This tells a spent budget apart from the account lock.
  - Returns `undefined` when there is no policy or the input is a plain `Error`.
- **`getRateLimitWait` tests**
  - Returns the wait only for a `RATE_LIMITED` refusal.
  - Returns `undefined` for other codes such as `CONFLICT`.

## Relationships
- Imports `aProblem` from `tests/support/unit/fixtures.ts` to build problem-details responses (status plus error list) for the `getRetryAfter`, `getRateLimitPolicy` and `getRateLimitWait` cases.

## Notes
- The empty-`errors` test records that an empty array is legal at the type level, so downstream readers must not index into it blindly.
- The `getFirstApiError` tests pass raw object literals, while the rate-limit tests go through `aProblem`.
- Comments in the file say `onResponseReject` builds the reject envelope and that a separate step-up module reads `REAUTH_REQUIRED` from it.
