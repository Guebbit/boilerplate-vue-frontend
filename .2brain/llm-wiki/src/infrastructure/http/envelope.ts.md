---
source: src/infrastructure/http/envelope.ts
generated_at: 2026-12-14T08:08:40.440592+00:00
model: claude-code:claude-sonnet-5-5
---

# src/infrastructure/http/envelope.ts

## Purpose
Type-guard based readers for the `errors` list in an RFC 9457 problem document. Every refusal from the server arrives in this shape, so the readers live in the HTTP transport layer rather than in a session store. They narrow `unknown` values to plain objects and check keys, so no declared type is trusted past the wire. A success response has no envelope: its body is the payload itself.

## Key elements
- `ApiErrorItem`: interface for one structured error. Both `code` and `details` are `unknown`, so the caller must verify them.
- `isObjectRecord(value)`: type guard that is true for any non-null object.
- `getFirstApiError(value)`: returns `errors[0]` from a rejection envelope or an axios `response.data`. It returns `undefined` if the body isn't an object, `errors` isn't an array, or the first entry isn't an object, which covers an empty `errors` array. A string body is parsed as JSON first, because requests made with `responseType: 'text'` return even error envelopes as strings.
- `getRetryAfter(value, code)`: returns `details.retryAfter` (seconds) only when the first error's `code` matches the given `ErrorCode` and the value is a number. Otherwise it returns `undefined`.
- `getRateLimitPolicy(value)`: returns `details.policy` as a string. It names the limiter that answered, for example `mfa-challenge` for a spent per-challenge budget. The per-account lock carries no policy.
- `getRateLimitWait(value)`: shorthand for `getRetryAfter(value, ERROR_CODES.RATE_LIMITED)`.

## Relationships
- Imports `ERROR_CODES` and `ErrorCode` from `@api/error-codes`, and `parseJsonSafe` from `@/infrastructure/utils/safe-storage.ts`.
- Its neighbors `antibot.ts` and `step-up.ts` sit in the same HTTP layer. The file's comments say that a step-up challenge on a text-typed response would go unread without the JSON parsing here, which ties this file to `step-up.ts`. The file's content shows no direct import or call involving `antibot.ts` or `step-up.ts`.

## Notes
- All readers return `undefined` rather than throwing when the shape doesn't match.
- `parsedBody` is module-private. A string that isn't valid JSON ends up as `undefined` per its docs, so `getFirstApiError` then returns `undefined`.
- `getRetryAfter` and `getRateLimitWait` accept anything a `.catch` caught, since all inputs are typed `unknown`.
