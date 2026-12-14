---
source: src/infrastructure/http/idempotency.ts
source_sha256: 9e86c9d716d833da3c36e04a1ee4f008a8f55ce5ff4abb2032329d301b7cf5c6
context_sha256: 2432c1cab85807e82accd10ae11676fa13e38353152032c575375c1b001dd3e6
generated_at: 2026-12-14T08:09:05.517157+00:00
model: claude-code:claude-sonnet-5-5
---

# src/infrastructure/http/idempotency.ts

## Purpose
Manages `Idempotency-Key` headers for guarded write requests, with one reusable key per user intent. A UUID is minted up front and kept only while the first attempt may still be running or never arrived (a lost connection, or `409 IDEMPOTENCY_IN_FLIGHT`). After any answer, including a 5xx, a fresh key is minted. The API stores and replays every answer for a given key, so resending a key after a fault would replay that fault.

## Key elements
- `IDEMPOTENCY_KEY_HEADER`: the header name, `'Idempotency-Key'`, which the backend `idempotency` middleware reads.
- `IdempotencyKeyKeeper`: interface with two methods.
  - `withKey(options?)` returns a shallow copy of the axios config with the current key in `headers`. Existing headers, such as an antibot token, are preserved.
  - `settle(error?)` mints a fresh key on success (`error` is `undefined`) or when `keepsIdempotencyKey(error)` is false. Otherwise it keeps the key.
- `useIdempotencyKey()`: creates one keeper with a key already minted. The key lives in a Vue `ref` and comes from `crypto.randomUUID()`. A component or store holds the keeper for as long as retries of the same intent should share the key.
- `IdempotencyKeysBySubject` / `useIdempotencyKeys()`: a lookup of keepers by subject, via `forSubject(subject)`. It creates a keeper on first use and caches it in a `Map`. This is for an operation that targets many records, so a key kept for record A is never sent for record B (the API refuses that as a reused key on a different request).
- `sendKeyed(keeper, call, options?)`: calls `call(keeper.withKey(options))`, then calls `keeper.settle()` on success or `keeper.settle(error)` on failure and rethrows the error. The result or rejection is passed through unchanged.

## Relationships
- The only graph neighbor is `src/infrastructure/utils/logger.ts`, and this file does not use it.
- All other dependencies (the `keepsIdempotencyKey` helper that decides whether a failure keeps the key, and the axios and Vue imports) come from outside the graph neighbors.

## Notes
- `sendKeyed` suits writes that only need "send, then settle". A write that re-reads after a failure should settle its own keeper instead.
- Keepers are not shared across intents. Create one per distinct user intent (a signup, a payment step, a contact-form submission).
- `withKey` spreads `options.headers` as a plain object. The lint suppression explains that this copies the enumerable entries of an `AxiosHeaders` instance.
