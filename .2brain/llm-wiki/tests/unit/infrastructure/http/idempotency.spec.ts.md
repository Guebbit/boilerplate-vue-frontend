---
source: tests/unit/infrastructure/http/idempotency.spec.ts
generated_at: 2026-12-14T12:20:13.734701+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/infrastructure/http/idempotency.spec.ts

## Purpose
Vitest unit tests for the idempotency-key helpers in `src/infrastructure/http/idempotency.ts`. They pin down the helper's central decision: when a key is kept across a retry and when a fresh one is minted. Keeping a key too long risks a duplicate charge, signup or send. Minting too eagerly risks the server rejecting a retry as a reused key on a different body.

## Key elements
- **`keyOf(config)`**: test helper that reads the `IDEMPOTENCY_KEY_HEADER` value from a config's `headers`. It uses a `!` non-null assertion because `withKey` always sets `headers`.
- **Failure fixtures**: plain `{ status, errors? }` objects that stand in for rejections.
  - `TRANSPORT_FAILURE`: status 0.
  - `SERVER_FAILURE`: 503.
  - `IN_FLIGHT`: 409 with code `IDEMPOTENCY_IN_FLIGHT`.
  - `OUTCOME_UNKNOWN`: 409 with code `IDEMPOTENCY_OUTCOME_UNKNOWN`.
  - `CLIENT_FAILURE`: 422.
- **`describe('useIdempotencyKey')`** checks that:
  - A key is minted immediately, before any call.
  - `withKey` preserves other per-call options (`onUploadProgress`) and custom headers.
  - After `settle(...)`, the **same** key is reused following a transport failure or an `IDEMPOTENCY_IN_FLIGHT` 409.
  - A **fresh** key is minted after a 5xx, a non-in-flight 409, a success (`settle()` with no argument), or a definitive 4xx.
- **`describe('useIdempotencyKeys')`** checks that:
  - `forSubject(id)` returns the same keeper for the same subject.
  - Subjects keep independent keys. A retained key for `order-1` doesn't affect `order-2`.
- **`describe('sendKeyed')`** checks that:
  - It passes the call the keyed options and mints a fresh key after each answer.
  - After a transport failure it rethrows the original rejection and resends the same key on the next attempt.

## Relationships
It imports `IDEMPOTENCY_KEY_HEADER`, `sendKeyed`, `useIdempotencyKey` and `useIdempotencyKeys` from `src/infrastructure/http/idempotency.ts` (via the `@/` alias). It also uses the `AxiosRequestConfig` type from `axios`. No graph neighbors are listed.

## Notes
- The tests describe the API contract in the fixtures' comments. The API stores and replays 5xx answers for a key. For `IDEMPOTENCY_OUTCOME_UNKNOWN` it expects the client to send a **new** key.
- Rejections are plain `{ status }` objects, not `Error`s. The `prefer-promise-reject-errors` ESLint rule is disabled inline for that reason.
