---
source: tests/unit/infrastructure/utils/request-ticket.spec.ts
generated_at: 2026-12-14T12:25:20.467995+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/infrastructure/utils/request-ticket.spec.ts

## Purpose
Unit tests for `createRequestTickets`, the request-ticket helper from `src/infrastructure/utils/request-ticket.ts`. They specify the ordering guarantees: a later request's answer wins however the network delivers responses, a reset invalidates anything still in flight, and the first answer of a new era is applied.

## Key elements
- **`createRequestTickets()`** (under test): returns an object with `take()` and `reset()`.
- **`tickets.take()`**: issues a ticket, which is a callable "claim". Calling it returns `true` if the answer may be applied and `false` if it is stale. It also has an `isSameEra()` method.
- **`tickets.reset()`**: starts a new era.
- **Test cases:**
  - Answers that arrive in request order are all applied.
  - An older answer is refused once a newer one has been applied.
  - A newer answer is applied even while an older request is still outstanding.
  - A property test (`fast-check`, fixed seed `20_261_005`) delivers five tickets in every shuffled order. The applied indices must be strictly increasing, and the last applied must be ticket 4, the freshest.
  - After `reset()`, tickets taken earlier return `false` and `isSameEra()` is `false`.
  - The first ticket taken after a reset is applied, and its `isSameEra()` is `true`.
  - A ticket that lost to a fresher answer returns `false` but keeps `isSameEra()` as `true`. Losing the race is different from being invalidated by a reset.

## Relationships
No graph neighbors. The file imports only `vitest`, `fast-check`, and the module under test, `src/infrastructure/utils/request-ticket.ts` (imported through the `@/` alias).

## Notes
- Claims have two separate signals: the call result says whether to apply the answer, and `isSameEra()` says whether a reset has happened since the ticket was taken.
- The property test passes `{ seed }` to `fc.assert`, so failures are reproducible.
- The property test uses `toSorted` and `Array.prototype.at`, so it needs a recent JS runtime.
