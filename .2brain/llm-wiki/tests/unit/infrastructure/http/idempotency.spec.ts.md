---
source: tests/unit/infrastructure/http/idempotency.spec.ts
generated_at: 2026-12-15T05:33:00.773897+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/infrastructure/http/idempotency.spec.ts

## Purpose
Vitest unit tests for the idempotency-key helpers in `src/infrastructure/http/idempotency.ts` (imported through the `@/infrastructure/http/idempotency.ts` alias). They pin down the header the helper attaches and when a key is kept across a retry versus replaced. A key kept too long risks a duplicate charge, signup or send. A key replaced too eagerly makes the server reject a retry as a reused key on a different body.

## Key elements
- **`keyOf(config)`**: test helper that reads the `IDEMPOTENCY_KEY_HEADER` value from a config's `headers`, using `!` because `withKey` always sets them.
- **Error fixtures**:
  - `TRANSPORT_FAILURE` (`{status: 0}`)
  - `SERVER_FAILURE` (503)
  - `IN_FLIGHT` (409 with code `IDEMPOTENCY_IN_FLIGHT`)
  - `OUTCOME_UNKNOWN` (409 with code `IDEMPOTENCY_OUTCOME_UNKNOWN`)
  - `CLIENT_FAILURE` (422)
- **`describe('useIdempotencyKey')`**:
  - A key is minted immediately.
  - `withKey` merges the caller's other options (e.g. `onUploadProgress`, custom headers) with the key header.
  - After `settle(...)`, the **same** key is reused following a transport failure or an `IN_FLIGHT` 409.
  - A **fresh** key is minted after success, a 5xx, a non-in-flight 409 (`OUTCOME_UNKNOWN`) or a definitive 4xx.
- **`describe('useIdempotencyKeys')`**: `forSubject(id)` returns the same keeper for the same subject. Subjects are isolated, so one subject's retry key does not leak into another.
- **`describe('sendKeyed')`**:
  - It passes the key to the call and mints a fresh one after a successful answer.
  - After a transport failure it rethrows the original rejection, and the next call resends the same key.

## Relationships
It imports `IDEMPOTENCY_KEY_HEADER`, `sendKeyed`, `useIdempotencyKey` and `useIdempotencyKeys` from the module under test, and the `AxiosRequestConfig` type from `axios`. It has no graph neighbors.

## Notes
- Failures are plain `{ status, errors? }` objects, not `Error` instances. The toolkit rejects with this shape, which `keepsIdempotencyKey` reads. An ESLint disable comment for `prefer-promise-reject-errors` covers this.
- The API contract encoded here: a 5xx or a non-in-flight 409 is stored and replayed for the same key, so the client must send a new key. Only a transport failure or an in-flight 409 keeps the key.
