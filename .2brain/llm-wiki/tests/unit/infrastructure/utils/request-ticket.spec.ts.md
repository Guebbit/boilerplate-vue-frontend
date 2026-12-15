---
source: tests/unit/infrastructure/utils/request-ticket.spec.ts
source_sha256: 4882de0e318c05733dca09d15ffcb7226a6e4a3a9c74905afe455a1c9b3dda40
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-15T05:35:58.962939+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/infrastructure/utils/request-ticket.spec.ts

## Purpose
Unit tests for `createRequestTickets`, a utility that orders asynchronous request answers. The tests pin down three guarantees: a later request's answer wins regardless of network delivery order, a reset invalidates anything still in flight, and the first answer after a reset applies.

## Key elements
- **`createRequestTickets()`** (imported from `src/infrastructure/utils/request-ticket.ts`, via the `@/` alias): the unit under test. Its API, as exercised here:
  - `tickets.take()` returns a ticket, which is a callable. Calling it returns `true` if its answer should be applied and `false` if it should be discarded.
  - `ticket.isSameEra()` reports whether the ticket was taken in the current era, meaning no `reset()` has happened since.
  - `tickets.reset()` starts a new era.
- **Test cases:**
  - Answers that arrive in the order the requests left are all applied.
  - An older ticket is refused once a newer one has been applied.
  - A newer ticket applies even while an older one is still outstanding.
  - A property test (fast-check, `shuffledSubarray` of indices 0–4, fixed `seed: 20_261_005`) takes five tickets and calls them in a random order. It asserts that the applied indices are strictly increasing and that index 4 is always the last one applied.
  - Tickets taken before `reset()` return `false` and report `isSameEra() === false`.
  - The first ticket taken after `reset()` applies and reports `isSameEra() === true`.
  - A ticket that lost to a fresher answer returns `false` but keeps `isSameEra() === true`. Losing a race is therefore different from being invalidated by a reset.

## Relationships
No graph neighbors. The file imports only `vitest`, `fast-check`, and the module under test.

## Notes
- The property test's seed is fixed, so its runs are deterministic.
- The property test relies on `Array.prototype.toSorted` and `Array.prototype.at`.
- `isSameEra()` is separate from the `true`/`false` result of calling the ticket. A stale-but-same-era ticket is refused, but its era is still current.
