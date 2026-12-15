---
source: tests/unit/infrastructure/http/envelope.spec.ts
generated_at: 2026-12-15T05:32:04.550120+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/infrastructure/http/envelope.spec.ts

## Purpose
Vitest unit tests for the problem-details readers in `src/infrastructure/http/envelope.ts`. These helpers pull structured API error data (the `{ errors }` list) out of rejected HTTP responses. Each test is commented with the real response shape it stands for, not an invented one that happens to pass.

## Key elements
- **`getFirstApiError` tests**
  - Reads the first structured error from a reject envelope. The test comment says `step-up.ts` reads `REAUTH_REQUIRED` this way.
  - Accepts a body that arrived as a JSON string. The comment ties this to `responseType: 'text'` requests such as the orders CSV export. Non-JSON strings give `undefined`.
  - Passes `details` through untouched, for example `details.retryAfter` on a 429.
  - Returns `undefined` for an empty `errors` array, a missing or non-array `errors`, an `errors` array holding a non-object, and for non-object rejections (`undefined`, `null`, a plain string).
- **`tooSoon(code, retryAfter)`** is a local helper. It builds a 429 problem via `aProblem` with `details.retryAfter`.
- **`getRetryAfter` tests**
  - Returns the seconds only when the error code matches the code asked for.
  - Returns `undefined` for another code, for a non-number `retryAfter` (such as the string `'42'`), and for a plain `Error`.
- **`getRateLimitPolicy` tests**
  - Reads `details.policy` (for example `'mfa-challenge'`) so a spent budget can be told apart from the account lock.
  - Returns `undefined` when there is no policy or the input is a plain `Error`.
- **`getRateLimitWait` tests**
  - Returns the wait for a `RATE_LIMITED` refusal.
  - Returns `undefined` for other codes such as `CONFLICT`.

## Relationships
- Imports `aProblem` from `tests/support/unit/fixtures.ts`. It is used to build 429 problem responses (status plus an `errors` list) for the `getRetryAfter`, `getRateLimitPolicy` and `getRateLimitWait` cases.
- Tests the readers `getFirstApiError`, `getRateLimitPolicy`, `getRateLimitWait` and `getRetryAfter`, imported from `@/infrastructure/http/envelope.ts`.

## Notes
- The empty-`errors` test comment says the contract puts no length guarantee on the array, so downstream readers must never index into it blindly.
- Some `getFirstApiError` cases pass raw object literals directly, without `aProblem`.
