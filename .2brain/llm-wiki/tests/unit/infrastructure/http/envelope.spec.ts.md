---
source: tests/unit/infrastructure/http/envelope.spec.ts
source_sha256: 692df94b6924572c49bee30ad9d4a3eed42be423d7d00f1d441461d962618cbb
context_sha256: 60e89e60e846750cf5595663650392ffbc337b0f4ee259b49ab2b358d76dfdf3
generated_at: 2026-12-24T23:53:49.639943+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/infrastructure/http/envelope.spec.ts

## Purpose
Vitest unit tests for the problem-details readers in `src/infrastructure/http/envelope.ts`, which pull structured error data out of rejected HTTP responses (the `{ errors: [...] }` list). Each case is tied to a real response shape it represents, such as the reject envelope, a text-mode body, or a 429 cooldown, rather than an arbitrary input that happens to pass.

## Key elements
- **`getFirstApiError` tests**:
  - Reads the first error from `{ errors: [...] }`, for example `REAUTH_REQUIRED`.
  - Parses a body that arrived as a JSON string, as with `responseType: 'text'` requests such as the orders CSV export. Non-JSON strings give `undefined`.
  - Passes `details` through untouched, for example `details.retryAfter` on a 429.
  - Returns `undefined` for an empty `errors` array, a missing or non-array `errors`, a non-object entry, and a non-object rejection (`undefined`, `null`, a plain string).
- **`tooSoon(code, retryAfter)`**: a local helper that builds a 429 problem through `aProblem`, with `details: { retryAfter }`.
- **`getRetryAfter` tests**:
  - Returns the seconds only when the error code matches the requested one.
  - Returns `undefined` for a different code, a non-numeric value (`'42'`), or a plain `Error`.
- **`getRateLimitPolicy` tests**: reads `details.policy`, for example `'mfa-challenge'`, so a spent budget can be told apart from the account lock. Returns `undefined` when no policy is present or the error is a plain `Error`.
- **`getRateLimitWait` tests**: returns the wait only for a `RATE_LIMITED` refusal, and `undefined` for other codes such as `CONFLICT`.

## Relationships
- Imports `aProblem` from `tests/support/unit/fixtures.ts` to build problem-details responses (`aProblem(429, [...])`) for the retry-after and rate-limit tests.
- Tests `getFirstApiError`, `getRateLimitPolicy`, `getRateLimitWait` and `getRetryAfter` from `src/infrastructure/http/envelope.ts`.

## Notes
- The empty-`errors` case documents that the type contract gives no length guarantee, so downstream readers must not index into the array blindly.
- Inputs include a number sent as a string and a plain `Error`, so these readers are expected to cope with malformed or non-HTTP rejections without throwing.
- Test comments name `onResponseReject` as the source of these envelopes and `step-up.ts` as the reader of `REAUTH_REQUIRED`.
