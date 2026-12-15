---
source: tests/support/unit/keyed-write-cases.ts
generated_at: 2026-12-15T05:26:55.463148+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/support/unit/keyed-write-cases.ts

## Purpose
A shared test helper that registers the standard set of cases every write sending an `Idempotency-Key` through `sendKeyed` must pass. It runs against a store spec's own mocked `orvalMutator`, so each store can verify the same key-reuse rules without duplicating the tests.

## Key elements
- `keyedWriteCases(send)`: the only export. Call it inside a spec's `describe`, passing the write under test, which must be repeatable with the same arguments. It registers five Vitest cases:
  - After a lost connection (`{ status: 0 }`) or the API's `IDEMPOTENCY_IN_FLIGHT` 409, the retry resends the same key. The first attempt must reject with that very failure object.
  - After a success, the next call sends a fresh key.
  - After a 422 or 500 answer, the next call sends a fresh key. The first attempt must reject with that very failure object.
- `attempt(send, fail?)`: records how many `orvalMutator` calls exist, optionally queues a one-time rejection of `fail`, runs `send`, and resolves to `{ key, failure }`. `failure` is the rejected value, or `undefined` on success.
- `keyAfter(before)`: scans the `orvalMutator` calls made after index `before` and returns the first `Idempotency-Key` header value found. Because it only looks at calls made during the attempt, a later re-read can't be mistaken for it.
- `TRANSPORT_FAILURE`, `IN_FLIGHT`, `ANSWERS`: the fixture failures used by the cases.

## Relationships
- `src/infrastructure/http/index.ts`: supplies `orvalMutator`. The helper reads its mock calls and queues rejections on it. The header name used to read the key, `IDEMPOTENCY_KEY_HEADER`, comes from the same HTTP infrastructure area (`idempotency.ts`).
- `src/modules/notes/tests/store.spec.ts`: a store spec that consumes this helper. It mocks `orvalMutator` itself and calls `keyedWriteCases` for its writes.
- `src/infrastructure/utils/logger.ts`: no interaction is visible in this file.

## Notes
- The calling spec must mock `orvalMutator` to answer the write with a valid body after the queued rejection. Otherwise the follow-up attempt and the success case won't work.
- Keys are compared only with `toBe` and `not.toBe`, plus a check that they are strings. Their format is never asserted.
- Rejections are compared by identity (`toBe`), so the write must propagate the original failure object unchanged.
