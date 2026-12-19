---
source: tests/unit/infrastructure/http/envelope.spec.ts
generated_at: 2026-12-19T06:37:22.513696+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/infrastructure/http/envelope.spec.ts

## Purpose
Vitest unit tests for the problem-details readers exported by the HTTP envelope module (imported as `@/infrastructure/http/envelope.ts`). These readers pull structured data out of the `{ errors: [...] }` envelope on rejected HTTP responses. Each case is tied to a real response shape (a reject envelope, a text-mode JSON body, a 429 cooldown) rather than an arbitrary input.

## Key elements
- **`getFirstApiError` tests**
  - Returns the first entry of `errors` from a reject envelope, e.g. `{ code: 'REAUTH_REQUIRED' }`.
  - Parses a body delivered as a JSON string, as with a `responseType: 'text'` request such as the orders CSV export. Non-JSON strings give `undefined`.
  - Passes `details` through untouched, e.g. `details.retryAfter`.
  - Returns `undefined` for an empty `errors` array, a missing or non-array `errors`, a non-object entry, and a non-object rejection (`undefined`, `null`, a plain string).
- **`tooSoon(code, retryAfter)`**: local helper that builds a 429 problem through `aProblem`, with `details.retryAfter`.
- **`getRetryAfter` tests**
  - Returns the number of seconds for the named code, e.g. `'RATE_LIMITED'`.
  - Returns `undefined` when the code differs, when `retryAfter` is not a number (the string `'42'`), or when given a plain `Error`.
- **`getRateLimitPolicy` tests**
  - Returns `details.policy` (e.g. `'mfa-challenge'`). The comment says this tells a spent budget apart from the account lock.
  - Returns `undefined` when there is no policy or the input is an `Error`.
- **`getRateLimitWait` tests**
  - Returns the wait for a `RATE_LIMITED` refusal and `undefined` for any other code.

## Relationships
- Imports `aProblem` from `tests/support/unit/fixtures.ts` to build 429 problem objects with a status and an errors list.

## Notes
- An empty `errors` array is legal at the type level, so the readers must never index into it blindly. One test pins this.
- `getRetryAfter` is strict: it needs both a matching code and a numeric `retryAfter`.
- Comments mention `onResponseReject` as the builder of the reject envelope and a `step-up.ts` consumer that reads `REAUTH_REQUIRED` from it.
