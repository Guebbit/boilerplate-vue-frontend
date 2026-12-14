---
source: tests/unit/infrastructure/http/envelope.spec.ts
generated_at: 2026-12-14T09:03:22.950279+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/infrastructure/http/envelope.spec.ts

## Purpose
Unit tests for the problem-details readers in `src/infrastructure/http/envelope.ts`, which pull structured information out of the `{ errors: [...] }` envelope of a rejected HTTP response. Each case is written to represent a real response shape (for example, what `onResponseReject` produces) rather than an invented one that happens to pass.

## Key elements
- **`getFirstApiError` tests**: cover reading the first error from a reject envelope (e.g. `REAUTH_REQUIRED`, which `step-up.ts` reads), from a body delivered as a JSON string (a `responseType: 'text'` request such as the orders CSV export), and `details` passed through untouched. They also check that it returns `undefined` for an empty `errors` array, for a missing, non-array or non-object `errors`, for non-JSON strings, and for non-object rejections (`undefined`, `null`, a thrown string).
- **`tooSoon(code, retryAfter)`**: local helper that builds a 429 problem via `aProblem`, with `details: { retryAfter }`.
- **`getRetryAfter` tests**: returns the seconds for the named code (`RATE_LIMITED`). It returns `undefined` for a different code, for a non-numeric `retryAfter` (`'42'`), and for a plain `Error`.
- **`getRateLimitPolicy` tests**: reads `details.policy` (e.g. `'mfa-challenge'`) so a spent budget can be told apart from the account lock. It returns `undefined` when there is no policy or the rejection is a plain `Error`.
- **`getRateLimitWait` tests**: returns the wait for a `RATE_LIMITED` refusal only, and `undefined` for other codes such as `CONFLICT`.

## Relationships
- Imports `aProblem` from `tests/support/unit/fixtures.ts` to build 429 problem responses for the `getRetryAfter`, `getRateLimitPolicy` and `getRateLimitWait` cases.
- Also exercises `getFirstApiError`, `getRetryAfter`, `getRateLimitPolicy` and `getRateLimitWait` from `src/infrastructure/http/envelope.ts` (not a graph neighbor, imported via the `@/` alias).

## Notes
- An empty `errors` array is treated as valid at the type level, so the readers must never index into it blindly.
- `getFirstApiError` accepts JSON-string bodies, but non-JSON strings (e.g. HTML) yield `undefined` rather than throwing.
