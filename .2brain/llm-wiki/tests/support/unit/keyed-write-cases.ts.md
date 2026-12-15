---
source: tests/support/unit/keyed-write-cases.ts
generated_at: 2026-12-14T12:05:11.178556+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/support/unit/keyed-write-cases.ts

## Purpose
A shared test helper that registers the standard set of cases every idempotency-keyed write (one sent through `sendKeyed` with an `Idempotency-Key` header) must pass. It runs against the calling spec's own mocked `orvalMutator`, so each store or action spec gets the same key-reuse and key-rotation checks without rewriting them.

## Key elements
- `keyedWriteCases(send)`: the only export. Call it inside the action's `describe`. It registers vitest cases through `it` and `it.each`:
  - **Lost connection and `IDEMPOTENCY_IN_FLIGHT`** (two cases): the retry sends the same key as the first attempt. The first attempt must reject with that exact failure object.
  - **Success** (one case): the next call sends a different key.
  - **A 422 and a 500** (two cases): the retry sends a different key. The first attempt must reject with that exact failure object.
- `TRANSPORT_FAILURE` (`{ status: 0 }`): models "no answer arrived".
- `IN_FLIGHT` (`{ status: 409, errors: [{ code: 'IDEMPOTENCY_IN_FLIGHT' }] }`): models the API saying the first attempt is still running.
- `ANSWERS`: the 422 and 500 table for the fresh-key cases.
- `attempt(send, fail?)`: records the mock call count, optionally queues `mockRejectedValueOnce(fail)`, runs `send`, and resolves to `{ key, failure }`. It never rejects.
- `keyAfter(before)`: reads the `Idempotency-Key` header from the `orvalMutator` calls made after `before` calls. It returns the first one that has the header.

## Relationships
- Imports `orvalMutator` from `@/infrastructure/http` (resolved by `src/infrastructure/http/index.ts`) and inspects its mock calls. It also imports `IDEMPOTENCY_KEY_HEADER` from `@/infrastructure/http/idempotency.ts` to read the header.
- Intended for use by the store specs that call `keyedWriteCases`, such as `src/modules/notes/tests/store.spec.ts` and `src/modules/account/tests/auth-signup.spec.ts`. Each spec supplies its own `orvalMutator` mock and its `send` function.

## Notes
- `orvalMutator` must already be a vitest mock in the calling spec, because the helper uses `vi.mocked(orvalMutator)`. After the queued rejection, the mock must answer the write with a valid body.
- `send` must be repeatable with the same arguments.
- `keyAfter` looks only at calls made during the attempt, so a re-read after the write is not mistaken for the keyed request.
- The "resend" case checks that the second key equals the first. It does not check that the first attempt failed with the same error object on the retry.
