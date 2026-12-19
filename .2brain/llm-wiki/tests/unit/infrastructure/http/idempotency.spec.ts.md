---
source: tests/unit/infrastructure/http/idempotency.spec.ts
generated_at: 2026-12-19T04:41:24.258731+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/infrastructure/http/idempotency.spec.ts

## Purpose
Vitest unit tests for the idempotency-key helpers in `src/infrastructure/http/idempotency.ts`. They check the header the helper attaches and when a key is reused across a retry versus replaced with a new one. A wrong choice either duplicates a charge, signup or send (key kept too long) or makes the server reject a reused key on a different body (key replaced too eagerly).

## Key elements
- **`keyOf(config)`**: test helper that reads the `IDEMPOTENCY_KEY_HEADER` value from a config. It uses `!` on `headers` because `withKey` always sets it.
- **Failure fixtures**: plain `{ status, errors? }` objects that stand in for rejections.
  - `TRANSPORT_FAILURE` (`status: 0`)
  - `SERVER_FAILURE` (503)
  - `IN_FLIGHT` (409 with `IDEMPOTENCY_IN_FLIGHT`)
  - `OUTCOME_UNKNOWN` (409 with `IDEMPOTENCY_OUTCOME_UNKNOWN`)
  - `CLIENT_FAILURE` (422)
- **`describe('useIdempotencyKey')`**:
  - A key is minted immediately, before any call.
  - `withKey` merges the caller's other options (`onUploadProgress`, custom headers) with the key header.
  - The same key is kept after `settle()` receives a transport failure or `IN_FLIGHT`.
  - A fresh key is minted after `settle()` receives a 5xx, a non-in-flight 409, a 4xx, or a success (no argument).
- **`describe('useIdempotencyKeys')`**: `forSubject(id)` returns the same keeper for the same subject. Subjects keep independent keys: settling `order-1` with a transport failure keeps its key and leaves `order-2` with a different one.
- **`describe('sendKeyed')`**:
  - It passes the key to the call and mints a new one after each answer.
  - After a transport failure it resends the same key and rethrows the original rejection.

## Relationships
The file has no graph neighbors. By import, it depends on `IDEMPOTENCY_KEY_HEADER`, `sendKeyed`, `useIdempotencyKey` and `useIdempotencyKeys` from the `@/infrastructure/http/idempotency.ts` module (the file under test), and on the `AxiosRequestConfig` type from `axios`.

## Notes
- The key-retention rules follow the API contract the tests describe:
  - Keep the key when the first attempt may still be running (transport failure, `IDEMPOTENCY_IN_FLIGHT`).
  - Mint a new key when the API would replay a stored answer (5xx, other 409s, 4xx, success).
  - For `IDEMPOTENCY_OUTCOME_UNKNOWN`, the contract says to send a new key.
- The rejection in the `sendKeyed` test is a plain `{ status }` object, not an `Error`. This is why an ESLint `prefer-promise-reject-errors` disable comment is there, and the comment says the toolkit rejects in that shape.
