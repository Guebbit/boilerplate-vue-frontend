---
source: tests/unit/infrastructure/http/idempotency.spec.ts
source_sha256: 428427ddac7cbb3ddba9e2a92a6867fd9487231954d1c3b402f611fe5bc511f6
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-24T23:29:17.899153+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/infrastructure/http/idempotency.spec.ts

## Purpose
Vitest unit tests for the idempotency-key helpers in `src/infrastructure/http/idempotency.ts`. They check the header that gets attached to requests. They also check when a key is reused across a retry and when a new one is minted. A key reused too long risks duplicate charges, signups or sends. A key minted too eagerly gets rejected by the server as a reused key on a different body.

## Key elements
- **`keyOf(config)`**: test helper that reads the `IDEMPOTENCY_KEY_HEADER` value from a config's headers, using a non-null assertion because `withKey` always sets `headers`.
- **Failure fixtures**: plain `{ status, errors? }` objects representing each outcome class:
  - `TRANSPORT_FAILURE`: status 0.
  - `SERVER_FAILURE`: 503.
  - `IN_FLIGHT`: 409 with code `IDEMPOTENCY_IN_FLIGHT`.
  - `OUTCOME_UNKNOWN`: 409 with code `IDEMPOTENCY_OUTCOME_UNKNOWN`.
  - `CLIENT_FAILURE`: 422.
- **`describe('useIdempotencyKey')`**:
  - A key is minted immediately, before any call.
  - `withKey` preserves other per-call options such as `onUploadProgress` and custom headers.
  - The **same** key is kept after a transport failure or an `IN_FLIGHT` 409.
  - A **fresh** key is minted after a success, a 5xx, a non-in-flight 409 (`OUTCOME_UNKNOWN`), or a definitive 4xx.
- **`describe('useIdempotencyKeys')`**: `forSubject(id)` returns the same keeper for the same subject. Keys for different subjects stay independent.
- **`describe('sendKeyed')`**:
  - It passes the key to the call and mints a fresh one after a successful answer.
  - After a transport failure it rethrows the original rejection and resends the same key on the next attempt.

## Relationships
This file has no graph neighbors. It imports `IDEMPOTENCY_KEY_HEADER`, `sendKeyed`, `useIdempotencyKey` and `useIdempotencyKeys` from the module under test, `src/infrastructure/http/idempotency.ts` (imported via the `@/` alias). It uses only the `AxiosRequestConfig` type from `axios`.

## Notes
- The retry rule, as encoded by the tests, is: keep the key only when the first attempt may still be running (transport failure or `IDEMPOTENCY_IN_FLIGHT`). Otherwise the API stores and replays its answer for that key, so a new key is needed.
- A 409 is not always a retry signal. `IDEMPOTENCY_OUTCOME_UNKNOWN` requires a **new** key.
- Rejections are plain `{ status }` objects rather than `Error` instances. An ESLint disable comment on `Promise.reject` covers this, because the code under test (referred to in a comment as `keepsIdempotencyKey`) reads that shape.
