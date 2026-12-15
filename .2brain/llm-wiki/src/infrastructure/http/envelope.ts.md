---
source: src/infrastructure/http/envelope.ts
generated_at: 2026-12-15T05:19:19.883013+00:00
model: claude-code:claude-sonnet-5-5
---

# src/infrastructure/http/envelope.ts

## Purpose
Type-guard based readers for the `errors` list in an RFC 9457 problem document. Every refusal from the server arrives in this shape, so the readers live in the transport layer rather than in a store. They narrow from `unknown` to a plain object and check keys, never trusting declared types. A success body is the payload itself, so there is nothing to unwrap for it.

## Key elements
- `ApiErrorItem`: interface for one structured error. `code` and `details` are both `unknown`, so callers must check them.
- `isObjectRecord(value)`: type guard for a non-null object (`Record<string, unknown>`).
- `parsedBody` (private): if the value is a string, runs it through `parseJsonSafe`. Any other value passes through unchanged. This covers requests made with `responseType: 'text'`, which hand back even error envelopes as strings.
- `getFirstApiError(value)`: reads `errors[0]` from a rejection envelope or an axios `response.data`. It returns `undefined` if the body isn't an object, `errors` isn't an array, or the first entry isn't an object. An empty `errors` array is legal, so it never assumes a first entry exists.
- `getRetryAfter(value, code)`: returns `details.retryAfter` when the first error's `code` equals the given `ErrorCode` and the value is a number. Otherwise it returns `undefined`.
- `getRateLimitPolicy(value)`: returns `details.policy` as a string. This names the limiter that answered, e.g. `mfa-challenge`. The per-account lock carries no policy.
- `getRateLimitWait(value)`: `getRetryAfter` specialised to `ERROR_CODES.RATE_LIMITED`.

## Relationships
- Imports `ERROR_CODES` and `ErrorCode` from `@api/error-codes`, and `parseJsonSafe` from `@/infrastructure/utils/safe-storage.ts`. Neither is one of the graph neighbors.
- Neighbors `antibot.ts` and `step-up.ts` sit in the same HTTP layer. The doc comments mention step-up challenges, which would go unread if a string body weren't parsed. The file content shows no direct import or reference to either neighbor.

## Notes
- All readers accept `unknown` and return `undefined` on any shape mismatch, so they are safe to call on whatever a `.catch` caught.
- `getRetryAfter` returns the server's own seconds-to-wait, so UI countdowns match what the server enforces.
