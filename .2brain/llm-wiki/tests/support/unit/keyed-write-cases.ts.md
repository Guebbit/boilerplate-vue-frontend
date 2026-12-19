---
source: tests/support/unit/keyed-write-cases.ts
source_sha256: 456cd63ff207d4d2bdc6e1d96bd505e50459707d34a1c3e8e9d6b4787fde04ef
context_sha256: 33218954683a1916a918a5241de580226304f595633582b07737e901a4396d4e
generated_at: 2026-12-19T04:36:31.067822+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/support/unit/keyed-write-cases.ts

## Purpose
A shared Vitest helper that registers the standard test cases every idempotent write must pass. These are writes that send an `Idempotency-Key` header through `sendKeyed`. It runs against the calling store spec's own mocked `orvalMutator`, so each store doesn't have to re-implement the key-reuse rules.

## Key elements
- **`keyedWriteCases(send)`** (exported): Registers five tests. Call it inside the action's `describe`. `send` is the write under test and must be repeatable with the same arguments. The cases are:
  - The same key is resent after a lost connection (`{ status: 0 }`). The write rejects with that exact failure.
  - The same key is resent after the API's `409` with `IDEMPOTENCY_IN_FLIGHT`. The write rejects with that exact failure.
  - A fresh key is sent after a success.
  - A fresh key is sent after a `422`. The write rejects with that exact failure.
  - A fresh key is sent after a `500`. The write rejects with that exact failure.
- **`attempt(send, fail?)`** (internal): Runs one send. If `fail` is given, it makes the mocked `orvalMutator` reject once with it. It returns `{ key, failure }`, where `failure` is the rejected value, or `undefined` on success.
- **`keyAfter(before)`** (internal): Reads the `Idempotency-Key` header from the first `orvalMutator` call made after the first `before` calls that carries the header. This stops a later re-read from being mistaken for the write.
- **`TRANSPORT_FAILURE`, `IN_FLIGHT`, `ANSWERS`** (internal): The failure fixtures. `ANSWERS` holds the 422 and 500 cases, which the API stores and replays for the same key.

## Relationships
- Imports `orvalMutator` from `src/infrastructure/http/index.ts` and inspects its recorded calls to read the key sent. The calling spec must already mock it.
- `src/modules/notes/tests/store.spec.ts` is the neighboring store spec in the graph, so it is presumably a consumer that calls `keyedWriteCases` with its own mocked `orvalMutator`.
- `src/infrastructure/utils/logger.ts` is a graph neighbor, but this file has no visible interaction with it.

## Notes
- The spec's `orvalMutator` mock must return a valid body for the write after the one-time rejection. Otherwise the follow-up attempts would not succeed.
- Key comparison relies on the header sitting in the second argument's `headers` of each `orvalMutator` call. The header name comes from `IDEMPOTENCY_KEY_HEADER`, imported from the HTTP module's `idempotency.ts`.
