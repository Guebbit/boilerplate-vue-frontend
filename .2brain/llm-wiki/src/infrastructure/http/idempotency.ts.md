---
source: src/infrastructure/http/idempotency.ts
source_sha256: 9e86c9d716d833da3c36e04a1ee4f008a8f55ce5ff4abb2032329d301b7cf5c6
context_sha256: 2432c1cab85807e82accd10ae11676fa13e38353152032c575375c1b001dd3e6
generated_at: 2026-12-14T09:57:02.676708+00:00
model: claude-code:claude-sonnet-5-5
---

# src/infrastructure/http/idempotency.ts

## Purpose
Manages `Idempotency-Key` headers for guarded write requests. Each user intent gets one reusable UUID. The key is kept only while the first attempt may still be running or never arrived (a lost connection, or `409 IDEMPOTENCY_IN_FLIGHT`). After any answer, including a 5xx, a fresh key is minted, because the API stores and replays every answer for a given key. Resending a key after a fault would replay the fault.

## Key elements
- `IDEMPOTENCY_KEY_HEADER`: the header name, `'Idempotency-Key'`, which the paired backend's `idempotency` middleware reads.
- `IdempotencyKeyKeeper`: interface with two methods.
  - `withKey(options?)` returns a shallow copy of the axios config with the current key in `headers`. Existing headers, such as an antibot token, are preserved.
  - `settle(error?)` mints a new key on success, or on a failure where `keepsIdempotencyKey(error)` is false. Otherwise it keeps the key.
- `useIdempotencyKey()`: creates a keeper holding a `crypto.randomUUID()` in a Vue `ref`, minted immediately. Use one per distinct user intent (a signup, a payment step, a contact-form submission).
- `IdempotencyKeysBySubject` / `useIdempotencyKeys()`: a lazily populated `Map` of keepers, exposed as `forSubject(subject)`. It is meant for one operation performed on many records, so a key kept for record A is never sent for record B.
- `sendKeyed(keeper, call, options?)`: calls `call(keeper.withKey(options))`, then calls `keeper.settle()` on success or `keeper.settle(error)` on failure, and rethrows the error. The caller gets the call's own promise result.

## Relationships
- `src/infrastructure/utils/logger.ts` is a graph neighbor, but this file does not use it.
- The decision on whether a failed attempt keeps its key is delegated to a helper, `keepsIdempotencyKey`, imported from an errors utility module.

## Notes
- `sendKeyed` is for writes that only need "send, then settle". A write that re-reads after a failure should settle its own keeper instead.
- Keepers are not shared: callers hold them for as long as retries of the same intent should reuse the same key.
- `withKey` spreads `options.headers`, which may be an `AxiosHeaders` instance. An ESLint `no-misused-spread` rule is disabled there on purpose.
- The header-merge shape mirrors the `withAntibotToken` helper, and header merging follows the approach used by `orvalMutator`, per comments in the file.
- `useIdempotencyKeys` never evicts keepers, so the map grows with the number of distinct subjects.
