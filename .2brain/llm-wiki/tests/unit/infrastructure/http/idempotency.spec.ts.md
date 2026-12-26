---
source: tests/unit/infrastructure/http/idempotency.spec.ts
source_sha256: 428427ddac7cbb3ddba9e2a92a6867fd9487231954d1c3b402f611fe5bc511f6
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-24T23:54:16.739547+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/infrastructure/http/idempotency.spec.ts

## Purpose
Vitest unit tests for the idempotency-key helpers in `src/infrastructure/http/idempotency.ts` (imported as `@/infrastructure/http/idempotency.ts`). They pin down when a key is reused across a retry and when a fresh one is minted. A key kept too long risks a duplicate charge, signup or send. A key minted too eagerly gets the retry rejected as a reused key on a different body.

## Key elements
- **`keyOf(config)`**: test helper that reads the `IDEMPOTENCY_KEY_HEADER` value from a config returned by `withKey`. It uses `!` because `withKey` always sets `headers`.
- **Failure fixtures**:
  - `TRANSPORT_FAILURE` is `{ status: 0 }`.
  - `SERVER_FAILURE` is a 503.
  - `IN_FLIGHT` is a 409 with code `IDEMPOTENCY_IN_FLIGHT`.
  - `OUTCOME_UNKNOWN` is a 409 with code `IDEMPOTENCY_OUTCOME_UNKNOWN`.
  - `CLIENT_FAILURE` is a 422.
- **`describe('useIdempotencyKey')`**:
  - A key is minted immediately, before any call.
  - `withKey` merges caller options (`onUploadProgress`, custom headers) with the key header.
  - The same key is kept after `settle` is given a transport failure or `IN_FLIGHT`.
  - A fresh key is minted after a 5xx, a non-in-flight 409, a success (`settle()` with no argument) and a 4xx.
- **`describe('useIdempotencyKeys')`**:
  - `forSubject(id)` returns the same keeper for the same subject.
  - Each subject keeps its own key, so settling `order-1` does not affect `order-2`.
- **`describe('sendKeyed')`**:
  - It passes the key to the call, and a fresh key is used on the next call after a success.
  - After a transport failure it resends the same key and rethrows the original rejection (`rejects.toBe(TRANSPORT_FAILURE)`).

## Relationships
It imports `IDEMPOTENCY_KEY_HEADER`, `sendKeyed`, `useIdempotencyKey` and `useIdempotencyKeys` from the module under test, `src/infrastructure/http/idempotency.ts`, and the `AxiosRequestConfig` type from `axios`. It has no other graph neighbors.

## Notes
- The rule for keeping a key is as follows:
  - Keep it when no answer arrived (transport failure) or the API says the first attempt is still running (`IDEMPOTENCY_IN_FLIGHT`).
  - Mint a new one when the API stores and replays its answer for the old key (5xx, a definitive 4xx, a success).
  - Mint a new one for `IDEMPOTENCY_OUTCOME_UNKNOWN`, since the API contract says to send a new key.
- Rejections use the plain `{ status }` shape rather than an `Error`. An eslint-disable comment for `prefer-promise-reject-errors` marks this, and the comment names `keepsIdempotencyKey` as the code that reads that shape.
