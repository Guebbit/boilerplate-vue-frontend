---
source: tests/unit/infrastructure/http/envelope.spec.ts
generated_at: 2026-12-19T04:40:25.014470+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/infrastructure/http/envelope.spec.ts

## Purpose
Vitest unit tests for the problem-details readers in `src/infrastructure/http/envelope.ts`, which read the `{ errors }` list from failed HTTP responses. Each case is tied to a real response shape (a reject envelope, a text-mode body, a 429) rather than an invented input.

## Key elements
- **`getFirstApiError` tests**
  - Return the first structured error from a reject envelope, e.g. `{ code: 'REAUTH_REQUIRED' }`.
  - Parse a body that arrives as a JSON string, as from a `responseType: 'text'` request such as the orders CSV export. Non-JSON strings give `undefined`.
  - Pass `details` through untouched.
  - Return `undefined` for an empty `errors` array, a missing or non-array `errors`, an `errors` array holding non-objects, and non-object rejections (`undefined`, `null`, a plain string).
- **`tooSoon(code, retryAfter)`** is a local helper. It builds a 429 problem through `aProblem` with `details.retryAfter`.
- **`getRetryAfter` tests**
  - Return the seconds for the named error code.
  - Return `undefined` for a different code, a non-numeric `retryAfter` (the string `'42'`), or a plain `Error`.
- **`getRateLimitPolicy` tests**
  - Return `details.policy` (e.g. `'mfa-challenge'`), which tells a spent budget apart from the account lock.
  - Return `undefined` when there is no policy or the input is a plain `Error`.
- **`getRateLimitWait` tests**
  - Return the wait only for a `RATE_LIMITED` refusal.
  - Return `undefined` for other codes such as `CONFLICT`.

## Relationships
- Imports `getFirstApiError`, `getRateLimitPolicy`, `getRateLimitWait` and `getRetryAfter` from `src/infrastructure/http/envelope.ts` (via the `@/` alias), which is the code under test.
- Imports `aProblem` from `tests/support/unit/fixtures.ts` to build 429 problem objects (status plus an error list).

## Notes
- An empty `errors` array is valid at the type level, so the readers must never index into it without checking.
- `getRetryAfter` is strict. It needs both a matching code and a numeric `retryAfter`.
