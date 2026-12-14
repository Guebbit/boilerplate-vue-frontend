---
source: tests/support/unit/keyed-write-cases.ts
generated_at: 2026-12-14T08:52:50.276858+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/support/unit/keyed-write-cases.ts

## Purpose
A shared Vitest helper that registers the cases every idempotent write (one sending an `Idempotency-Key` through `sendKeyed`) must pass. It runs against the calling store spec's own mocked `orvalMutator`. It checks that the same key is reused after a lost connection or the API's "first attempt still running" 409, and that a fresh key is used after a success or after any stored answer.

## Key elements
- `keyedWriteCases(send)` — the only export. Call it inside a `describe`, and it registers five tests (two from the first `it.each`, one standalone, two from the second `it.each`):
  - Same key resent after a lost connection (`{ status: 0 }`) or `IDEMPOTENCY_IN_FLIGHT` (409). The first attempt must reject with that exact failure object.
  - Fresh key after a success.
  - Fresh key after a 422 or a 500. The first attempt must reject with that exact failure.
- `attempt(send, fail?)` — makes one call. If `fail` is given, it queues it with `mockRejectedValueOnce` on `orvalMutator`. It resolves to `{ key, failure }`, where `failure` is the rejected value or `undefined`.
- `keyAfter(before)` — returns the first `Idempotency-Key` header value found among the `orvalMutator` calls made after the first `before` calls.
- `TRANSPORT_FAILURE`, `IN_FLIGHT`, `ANSWERS` — fixture failures. `ANSWERS` holds the 422 and 500 cases.

## Relationships
- `src/infrastructure/http/index.ts` — supplies `orvalMutator`, which the helper inspects through its mock call records. The spec must already have mocked it. The header name `IDEMPOTENCY_KEY_HEADER` is imported from a sibling `idempotency.ts` module in the same folder and is read from each recorded call's headers.
- `src/modules/notes/tests/store.spec.ts` — a consumer. It passes its write action in as `send`.
- `src/infrastructure/utils/logger.ts` — no interaction is visible in this file.

## Notes
- The spec's `orvalMutator` mock must answer the write with a valid body once the queued rejection is consumed. Otherwise the follow-up attempt fails.
- `send` must be repeatable with the same arguments.
- `keyAfter` takes the first request that carries the header after the attempt began. A re-read made after the write therefore cannot be mistaken for the write.
- Keys are compared only through the header on the mocked calls. The helper does not inspect how `sendKeyed` generates or stores them.
