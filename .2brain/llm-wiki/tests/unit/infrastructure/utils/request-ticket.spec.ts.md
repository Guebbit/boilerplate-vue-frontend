---
source: tests/unit/infrastructure/utils/request-ticket.spec.ts
generated_at: 2026-12-14T09:09:57.720067+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/infrastructure/utils/request-ticket.spec.ts

## Purpose
Unit tests for `createRequestTickets`, imported through the `@/` alias as `@/infrastructure/utils/request-ticket.ts`. They pin down the ordering rules for concurrent requests: a later request's answer wins regardless of network delivery order, a reset invalidates anything in flight, and the first answer of a new "era" is applied.

## Key elements
- **`createRequestTickets()`** (the unit under test) returns an object with `take()` and `reset()`.
- **`tickets.take()`** returns a claim function. Calling it returns `true` if the answer should be applied, `false` if it is stale. The claim also has an `isSameEra()` method.
- **`tickets.reset()`** starts a new era.
- **Tests, by behavior:**
  - In-order answers are all applied.
  - An older answer is refused once a newer one has been applied.
  - A newer answer is applied even while an older one is still outstanding.
  - A property-based test (`fast-check`) takes 5 tickets and claims them in every shuffled order. The applied indices must be strictly increasing and the last applied must be index 4 (the freshest).
  - After `reset()`, tickets taken earlier return `false` and `isSameEra()` is `false`.
  - The first ticket taken after a reset applies, and `isSameEra()` is `true`.
  - A ticket that lost to a fresher answer still reports `isSameEra() === true`, so losing the race is not the same as being from a dead era.

## Relationships
No graph neighbors. The only dependencies are the implementation module imported via the `@/infrastructure/utils/request-ticket.ts` alias, plus `vitest` and `fast-check`.

## Notes
- The property test uses a fixed seed (`20_261_005`), so it is deterministic.
- `isSameEra()` is separate from the claim's boolean result. A stale answer within the current era returns `false` but is still in the same era, whereas a pre-reset ticket is both stale and from a different era.
