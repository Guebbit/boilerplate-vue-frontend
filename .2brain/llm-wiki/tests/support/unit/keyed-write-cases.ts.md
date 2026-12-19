---
source: tests/support/unit/keyed-write-cases.ts
source_sha256: 456cd63ff207d4d2bdc6e1d96bd505e50459707d34a1c3e8e9d6b4787fde04ef
context_sha256: 4922d332089ffa731ea97887c7a505fbcdfbdbf868f495fea6e1edd42b732198
generated_at: 2026-12-19T06:31:59.062820+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/support/unit/keyed-write-cases.ts

## Purpose
A shared test helper that registers the standard set of Vitest cases every write sending an `Idempotency-Key` through `sendKeyed` must pass. It runs against the calling spec's own mocked `orvalMutator`. It checks that the same key is reused after a lost connection or the API's "first attempt still running" 409, and that a fresh key is used after a success or any stored answer.

## Key elements
- `keyedWriteCases(send)` is the only export. Call it inside the action's `describe`. It registers five tests (two parameterised cases, one single test, two more parameterised cases):
  - **Same key resent** after a transport failure (`{ status: 0 }`) or `IDEMPOTENCY_IN_FLIGHT` (409). Each also checks that the first attempt rejects with that exact failure.
  - **Fresh key** after a success.
  - **Fresh key** after a 422 or a 500. Each also checks that the first attempt rejects with that exact failure.
- `attempt(send, fail?)` (internal) records the current `orvalMutator` call count and optionally queues a one-time rejection with `mockRejectedValueOnce`. It then calls `send()` and returns `{ key, failure }`.
- `keyAfter(before)` (internal) returns the first `Idempotency-Key` header found in the `orvalMutator` calls made after the given count.
- `TRANSPORT_FAILURE`, `IN_FLIGHT` and `ANSWERS` (internal) are the canned failure fixtures.

## Relationships
- `src/infrastructure/http/index.ts`: supplies `orvalMutator`, which the file inspects for its recorded calls. The consuming spec must have mocked it.
- `src/modules/notes/tests/store.spec.ts` and `src/modules/account/tests/auth-signup.spec.ts` are the consuming specs. They call `keyedWriteCases` with their own write action.
- `src/infrastructure/utils/logger.ts` has no interaction visible in this file.

## Notes
- The spec's `orvalMutator` mock must answer the write with a valid body once the queued rejection has been used. Otherwise the second attempt in each case will not settle as a success.
- `send` must be repeatable with the same arguments.
- `keyAfter` takes the first request after the call count that holds the header, so a later re-read after the write is not mistaken for the attempt's own request.
- Key comparison uses `toBe` on the strings. Reused-key cases assert equality, and fresh-key cases assert inequality.
