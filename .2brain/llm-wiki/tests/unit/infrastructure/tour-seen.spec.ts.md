---
source: tests/unit/infrastructure/tour-seen.spec.ts
generated_at: 2026-12-14T12:23:33.482404+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/infrastructure/tour-seen.spec.ts

## Purpose
Vitest unit tests for `src/infrastructure/tour-seen.ts`, which records that a browser has already shown a given product tour. The tests pin down the record's behavior: keys are scoped by account, tour and version; everything lives in one `localStorage` record; the list is capped; the record expires after about six months; and a damaged record is harmless.

## Key elements
- `beforeEach` — clears `localStorage` so each test starts clean.
- `tourSeenKey` tests:
  - Keys differ by account, tour name and version.
  - A guest (`undefined` account) gets the key `guest:welcome:1`, never an account id.
- `markTourSeen` / `hasSeenTour` tests:
  - A marked key is remembered, and other accounts' keys are not.
  - A bumped version counts as unseen, so the tour shows once more.
  - Adding a key keeps earlier ones, and repeating a key adds no duplicate.
  - Past the cap, the oldest keys are dropped. After 45 marks, `a:tour0:1` is gone and `a:tour44:1` remains.
  - A malformed JSON record under the `toursSeen` key reads as empty rather than throwing. Marking afterwards works.
  - A parameterized `it.each` ignores structurally invalid records: a non-record object, a record with no `savedAt`, and a record whose `keys` is not a list.
  - Expiry: a record is forgotten six months after its last change (true at 182 days, false at 184 days), and a new `markTourSeen` restarts the clock.

## Relationships
It imports only `hasSeenTour`, `markTourSeen` and `tourSeenKey` from the module under test, `src/infrastructure/tour-seen.ts` (imported as `@/infrastructure/tour-seen.ts`). It has no other graph neighbors.

## Notes
- The stored record has the shape `{ savedAt, keys }` under the `localStorage` key `toursSeen`.
- Both `markTourSeen` and `hasSeenTour` take an optional "now" timestamp as a last argument (in ms). This makes the expiry tests deterministic without fake timers.
- The invalid-record cases pass a "now" of `2`, so a record without a time is rejected on its shape, not merely treated as expired.
- The exact cap value is not stated in the tests. They only show that 45 marks push out the first key.
