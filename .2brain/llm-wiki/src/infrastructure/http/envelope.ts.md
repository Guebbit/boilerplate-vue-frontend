---
source: src/infrastructure/http/envelope.ts
source_sha256: dc0de660f1cc74f2e5291fe9b76ebdb71d6b05cd7304427822e7c2834f1cb1c0
context_sha256: 95d32c342917f370e643cacbbbda106ac3e2ee43fd331c36b5bff5d25635bfd3
generated_at: 2026-12-14T09:56:37.726308+00:00
model: claude-code:claude-sonnet-5-5
---

# src/infrastructure/http/envelope.ts

## Purpose
Type-guard based readers for the `errors` list of an RFC 9457 problem document. Every refusal from the server arrives in this shape, so the reading logic lives in the HTTP transport layer rather than in a session store. The readers narrow `unknown` values to plain objects and check keys, never trusting declared types past the wire. A success has no envelope: its body is the payload itself.

## Key elements
- `ApiErrorItem` — interface for one structured error; `code` and `details` are both `unknown`.
- `isObjectRecord(value)` — type guard: `true` for any non-null object.
- `getFirstApiError(value)` — returns `errors[0]` from a rejection or raw error body, or `undefined` if the shape doesn't match. It does not assume a first entry exists, since an empty `errors` array is legal. A string body is JSON-parsed first (internal `parsedBody`, via `parseJsonSafe`).
- `getRetryAfter(value, code)` — returns `details.retryAfter` (a number) only when the first error's `code` matches the given `ErrorCode`. Otherwise it returns `undefined`.
- `getRateLimitPolicy(value)` — returns `details.policy` (a string), the name of the limiter that answered (e.g. `mfa-challenge`). A per-account lock carries none.
- `getRateLimitWait(value)` — `getRetryAfter` specialised to `ERROR_CODES.RATE_LIMITED`.

## Relationships
- The `parsedBody` comment mentions step-up challenges (the domain of the neighbor `src/infrastructure/http/step-up.ts`) on `responseType: 'text'` requests, which would go unread if a string body weren't parsed. This file doesn't import `step-up.ts`; they sit in the same HTTP layer.
- No direct reference to `src/infrastructure/http/antibot.ts` appears in this file.

## Notes
- All readers accept `unknown`, either a caught value or a raw body, and return `undefined` instead of throwing on a mismatch.
- A string body that isn't valid JSON yields `undefined` (per the `parsedBody` doc comment).
- Inputs may be the envelope built by `onResponseReject` or an axios error's `response.data`.
- Only the first error in `errors` is ever inspected.
