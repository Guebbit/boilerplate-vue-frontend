---
source: tests/unit/infrastructure/utils/request-ticket.spec.ts
source_sha256: 4882de0e318c05733dca09d15ffcb7226a6e4a3a9c74905afe455a1c9b3dda40
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-24T23:56:54.518968+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/infrastructure/utils/request-ticket.spec.ts

## Purpose
Vitest unit tests for `createRequestTickets` from `src/infrastructure/utils/request-ticket.ts` (imported via the `@/infrastructure/utils/request-ticket.ts` alias). They pin down the ordering guarantees of request tickets. A later request's answer wins however the network delivers responses. A reset invalidates everything in flight. The first answer of a new era is applied.

## Key elements
- **`createRequestTickets()`** (the unit under test) returns a ticket factory. The tests use these members:
  - `take()` issues a ticket, which is a callable.
  - `reset()` starts a new era.
- **Ticket call, `ticket()`** returns `true` if its answer should be applied and `false` if it is stale.
- **`ticket.isSameEra()`** returns whether the ticket was taken in the current era, meaning no reset has happened since.
- **Example tests** cover these cases:
  - In-order answers are all applied.
  - An older answer is refused once a newer one has been applied.
  - A newer answer applies even while an older one is still outstanding.
  - A ticket taken before `reset()` returns `false` and reports `isSameEra() === false`.
  - The first ticket after a reset applies and reports `isSameEra() === true`.
  - A ticket that lost to a fresher answer returns `false` but keeps `isSameEra() === true`.
- **Property test** uses `fast-check` with `fc.shuffledSubarray` to deliver five tickets in every random order. It asserts two things:
  - The applied indices are strictly increasing.
  - The last applied index is always 4, the newest ticket.

## Relationships
No graph neighbors. The file imports only the module under test and the test libraries `vitest` and `fast-check`.

## Notes
- The property test uses a fixed `seed` (`20_261_005`), so runs are deterministic and reproducible.
- Losing to a fresher answer (stale) is different from being killed by a reset (a different era). `isSameEra()` tells the two apart: only a reset makes it `false`.
- Calling a ticket both checks and, when it returns `true`, records that answer as applied. After that, older tickets return `false`. This is how the tests use it: `newer()` is called before `older()`.
