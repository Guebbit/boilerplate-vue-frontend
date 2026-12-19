---
source: tests/unit/infrastructure/utils/request-ticket.spec.ts
generated_at: 2026-12-19T06:40:54.306473+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/infrastructure/utils/request-ticket.spec.ts

## Purpose
Unit tests for `createRequestTickets` from `src/infrastructure/utils/request-ticket.ts`. They specify the ordering guarantees of request tickets: a later request's answer wins however the network delivers responses, a reset invalidates anything in flight, and the first answer of a new era is applied.

## Key elements
- **`createRequestTickets()`** (the unit under test): returns an object with `take()` and `reset()`.
- **`tickets.take()`**: returns a claim function. Calling it returns `true` if the answer may be applied and `false` if it is stale. The claim also has an `isSameEra()` method.
- **`tickets.reset()`**: starts a new era.
- **Test cases:**
  - In-order answers are all applied.
  - An older answer is refused once a newer one has been applied.
  - A newer answer is applied even while an older one is still outstanding.
  - A property-based test (fast-check) shuffles delivery order for 5 tickets. The applied indices must be strictly increasing and the last applied must be ticket 4, the newest.
  - A ticket taken before `reset()` returns `false` and `isSameEra()` returns `false`.
  - The first ticket taken after `reset()` is applied and `isSameEra()` returns `true`.
  - A ticket that lost to a fresher answer still reports `isSameEra() === true`.

## Relationships
No graph neighbors. The file's only dependencies are `vitest`, `fast-check`, and the module under test, imported via the alias `@/infrastructure/utils/request-ticket.ts`.

## Notes
- The property test uses a fixed fast-check `seed` (`20_261_005`), so it is deterministic and reproducible.
- `isSameEra()` is separate from the claim result. A ticket can be refused because a newer answer won (`false`) and still be in the same era. A reset makes both `false`.
- The property test uses `Array.prototype.toSorted` and `.at`, so it needs a runtime that supports them.
