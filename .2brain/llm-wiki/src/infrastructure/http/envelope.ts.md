---
source: src/infrastructure/http/envelope.ts
source_sha256: dc0de660f1cc74f2e5291fe9b76ebdb71d6b05cd7304427822e7c2834f1cb1c0
context_sha256: 95d32c342917f370e643cacbbbda106ac3e2ee43fd331c36b5bff5d25635bfd3
generated_at: 2026-12-24T04:17:21.103712+00:00
model: claude-code:claude-sonnet-5-5
---

# src/infrastructure/http/envelope.ts

## Purpose
Type-guard based readers for the `errors` list of an RFC 9457 problem document. Each reader narrows `unknown` to a plain object and checks the key before use, so no declared type is trusted past the wire. It lives in the HTTP transport layer rather than a store because the problem shape belongs to the transport: every refusal arrives in it, and none of it concerns the session. A success has nothing to unwrap, since its body is the payload itself.

## Key elements
- `ApiErrorItem`: interface for one structured error. Both `code` and `details` are typed `unknown`, because the generated types assert the shape and never verify it.
- `isObjectRecord(value)`: type guard that is true for any non-null object.
- `getFirstApiError(value)`: returns `errors[0]` from a rejection envelope or a raw error body.
  - It returns `undefined` if the body isn't an object, `errors` isn't an array, or the first entry isn't an object.
  - It never assumes a first entry exists, because an empty `errors` array is legal.
  - Internally, a string body is run through `parseJsonSafe` first (private helper `parsedBody`). This covers requests made with `responseType: 'text'`, which hand even the error envelope over as a string.
- `getRetryAfter(value, code)`: returns `details.retryAfter` as a number, but only when the first error's `code` equals the given `ErrorCode`. Otherwise it returns `undefined`.
- `getRateLimitPolicy(value)`: returns `details.policy` as a string, naming the limiter that answered (e.g. `mfa-challenge`). The per-account lock carries none.
- `getRateLimitWait(value)`: `getRetryAfter` fixed to `ERROR_CODES.RATE_LIMITED`.

## Relationships
- The neighbors `antibot.ts` and `step-up.ts` sit in the same HTTP layer. The file comments mention that a step-up challenge on a text-typed response would otherwise go unread, which suggests `step-up.ts` reads challenges through these helpers. This file itself shows no direct import or call to either neighbor.
- Its own imports are `ERROR_CODES` and `ErrorCode` from `@api/error-codes`, and `parseJsonSafe` from a shared utility module.

## Notes
- The file does not throw. Any shape mismatch yields `undefined`, so callers must handle that.
- `getRetryAfter` returns a value only when both the code matches and `retryAfter` is a number.
- The values are the server's own seconds-to-wait, so a UI can count down the number the server will actually enforce.
