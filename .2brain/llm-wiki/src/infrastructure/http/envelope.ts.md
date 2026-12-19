---
source: src/infrastructure/http/envelope.ts
generated_at: 2026-12-19T04:31:12.493124+00:00
model: claude-code:claude-sonnet-5-5
---

# src/infrastructure/http/envelope.ts

## Purpose
Type-guard based readers for the `errors` list in an RFC 9457 problem document. Every refusal from the server arrives in this shape, so the readers live in the transport layer rather than in a store. Each reader narrows from `unknown` to a plain object and then checks the key. It never trusts the generated types. A success response has no envelope: its body is the payload itself.

## Key elements
- `ApiErrorItem`: interface for one structured error. Its `code` and `details` fields are both `unknown`.
- `isObjectRecord(value)`: type guard that returns true for any non-null object.
- `parsedBody` (private): parses a string body as JSON via `parseJsonSafe`. Any other value passes through unchanged. This covers requests made with `responseType: 'text'`, which deliver even error envelopes as strings.
- `getFirstApiError(value)`: returns `errors[0]` from a rejection envelope or an axios `response.data`. It returns `undefined` if the shape doesn't match, including when `errors` is empty.
- `getRetryAfter(value, code)`: returns `details.retryAfter` (a number) only when the first error's `code` equals the given `ErrorCode`. Otherwise it returns `undefined`.
- `getRateLimitPolicy(value)`: returns `details.policy` (a string), the name of the limiter that answered. For example, `mfa-challenge` marks a spent per-challenge budget. The per-account lock carries no policy.
- `getRateLimitWait(value)`: shortcut for `getRetryAfter(value, ERROR_CODES.RATE_LIMITED)`.

## Relationships
- The graph lists `src/infrastructure/http/antibot.ts` and `src/infrastructure/http/step-up.ts` as neighbors in the same HTTP layer. This file doesn't import either of them. The doc comments mention step-up challenges, which these readers are meant to keep readable even when the body arrives as a string. The `REAUTH_REQUIRED` code also appears as an example.
- Outside the neighbor graph, it imports `ERROR_CODES` and `ErrorCode` from `@api/error-codes` and `parseJsonSafe` from `@/infrastructure/utils/safe-storage.ts`.

## Notes
- All readers take `unknown`, so they can be applied directly to whatever a `.catch` caught or to a raw error body.
- An empty `errors` array is legal at the type level, so no reader assumes a first entry exists.
- `getRateLimitWait` covers both a spent budget and the 2FA wrong-code lock. Both answer `RATE_LIMITED` with `details.retryAfter`.
