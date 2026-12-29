---
source: tests/support/unit/keyed-write-cases.ts
source_sha256: 456cd63ff207d4d2bdc6e1d96bd505e50459707d34a1c3e8e9d6b4787fde04ef
context_sha256: fd15e1292e10113476f2474485edece66002fbd995e51734b1c412f397b5b255
generated_at: 2026-12-29T06:19:52.448349+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/support/unit/keyed-write-cases.ts

## Purpose
Shared Vitest helper that registers the cases every write sending an `Idempotency-Key` through `sendKeyed` must pass. Each store spec supplies its own mocked `orvalMutator` and calls this helper, so the key-reuse rules are checked the same way everywhere. The rules: reuse the same key after a lost connection or the API's "first attempt still running" 409, and use a fresh key after a success or any stored answer.

## Key elements
- `keyedWriteCases(send)` is the only export. Call it inside the action's `describe`. It registers these cases:
  - Same key resent after a lost connection (`{ status: 0 }`) or after `IDEMPOTENCY_IN_FLIGHT` (409). The first attempt must reject with that exact failure object.
  - Fresh key after a success.
  - Fresh key after a 422 or a 500, with the first attempt rejecting with that exact failure.
- `attempt(send, fail?)` sends once, optionally queuing `mockRejectedValueOnce(fail)`. It resolves to `{ key, failure }` and never rejects.
- `keyAfter(before)` returns the `Idempotency-Key` header from the first `orvalMutator` call after the first `before` calls that carries one. This stops a later re-read from being mistaken for the attempt's own key.
- Constants `TRANSPORT_FAILURE`, `IN_FLIGHT` and `ANSWERS` hold the simulated failures.

## Relationships
- Imports `orvalMutator` from `src/infrastructure/http/index.ts` and inspects its mock calls via `vi.mocked`. The spec that uses this helper is responsible for mocking it.
- Imports `IDEMPOTENCY_KEY_HEADER` from `@/infrastructure/http/idempotency.ts` to find the key in the request headers.
- Used by `src/modules/notes/tests/store.spec.ts`, `src/modules/webhooks/tests/store.spec.ts` and `src/modules/account/tests/auth-signup.spec.ts`, each of which passes its own write as `send`.
- `src/infrastructure/utils/logger.ts` is a graph neighbor, but this file does not reference it.

## Notes
- The caller's `orvalMutator` mock must return a valid body after the rejected attempt, because the second attempt and the success case rely on it.
- `send` must be repeatable with identical arguments.
- Each `attempt` reads only the headers of calls made during that attempt, so earlier calls in the same test don't affect the result.
