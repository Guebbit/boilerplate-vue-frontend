---
source: tests/unit/infrastructure/http/idempotency.spec.ts
generated_at: 2026-12-14T09:05:06.440753+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/infrastructure/http/idempotency.spec.ts

## Purpose
Vitest unit tests for the idempotency-key helpers in `src/infrastructure/http/idempotency.ts`. They pin down the helper's core decision: after a call settles, whether the same key is kept for a retry or a fresh one is minted. Keeping a key too long risks duplicate charges, signups or sends. Minting too eagerly risks the server rejecting a retry as a reused key on a different body.

## Key elements
- **Fixtures**: plain `{ status, errors? }` objects stand in for failures.
  - `TRANSPORT_FAILURE` (`status: 0`)
  - `SERVER_FAILURE` (503)
  - `IN_FLIGHT` (409 with `IDEMPOTENCY_IN_FLIGHT`)
  - `OUTCOME_UNKNOWN` (409 with `IDEMPOTENCY_OUTCOME_UNKNOWN`)
  - `CLIENT_FAILURE` (422)
- **`keyOf(config)`**: reads the `IDEMPOTENCY_KEY_HEADER` value from the config that `withKey` returns. It uses a non-null assertion on `headers`.
- **`useIdempotencyKey` tests**:
  - A key exists before any call is made.
  - `withKey` merges the caller's other options, such as `onUploadProgress` and custom headers, with the header.
  - `settle(...)` keeps the **same** key after a transport failure or an `IN_FLIGHT` 409.
  - `settle(...)` mints a **fresh** key after a success (`settle()` with no argument), a 5xx, an `OUTCOME_UNKNOWN` 409, or a 4xx.
- **`useIdempotencyKeys` tests**: `forSubject(id)` returns the same keeper for the same subject. Subjects are independent: settling `order-1` with a transport failure keeps its key and does not affect `order-2`.
- **`sendKeyed` tests**:
  - It passes the call a config containing the key, and a fresh key is used on the next call after a success.
  - After a transport failure it rethrows the original rejection and resends the same key on the next call.

## Relationships
This file has no graph neighbors. Its only import from the codebase is the module under test, `src/infrastructure/http/idempotency.ts` (imported as `@/infrastructure/http/idempotency.ts`). That module supplies `IDEMPOTENCY_KEY_HEADER`, `sendKeyed`, `useIdempotencyKey` and `useIdempotencyKeys`. The tests also use the `AxiosRequestConfig` type from `axios`.

## Notes
- The retry rules follow the API contract the fixtures describe: 5xx and non-`IN_FLIGHT` 409 responses are stored or replayed by the API, so they need a new key. Only a transport failure or `IN_FLIGHT` keeps the key.
- Rejections are plain `{ status }` objects rather than `Error`s. This is why `sendKeyed`'s transport-failure test disables the `prefer-promise-reject-errors` lint rule.
