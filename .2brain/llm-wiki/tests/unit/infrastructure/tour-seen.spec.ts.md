---
source: tests/unit/infrastructure/tour-seen.spec.ts
source_sha256: 4acf3ad6daacf5135a2a677d856884cacdfde0d2f412a194a89252a96ba7eb86
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-24T23:56:06.165671+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/infrastructure/tour-seen.spec.ts

## Purpose
Vitest unit tests for `src/infrastructure/tour-seen.ts`, the record of which guided tours a browser has already shown. The tests pin down how keys are built, how they are stored in a single `localStorage` record, and how that record is capped, expired, and tolerated when damaged.

## Key elements
- **`beforeEach`**: clears `localStorage` so each test starts clean.
- **`tourSeenKey` tests**:
  - The key differs by account, tour name, and version.
  - A guest (`undefined` account) gets `guest:welcome:1`, never an account id.
- **`markTourSeen` / `hasSeenTour` tests**:
  - A marked key is remembered, and other accounts' keys are not.
  - A bumped version counts as unseen, so the tour shows again.
  - Earlier keys are kept when new ones are added, and repeats are not duplicated.
  - Past the cap, the oldest keys are dropped. After 45 marks, `a:tour0:1` is gone and `a:tour44:1` remains.
  - A malformed JSON record is read as empty, and a later mark works normally.
  - A parameterized `it.each` case ignores records of the wrong shape: a non-record object, a missing `savedAt`, or `keys` that is not a list.
  - Expiry: the record is forgotten about six months after its last change. It is still seen at 182 days and not at 184 days. Marking a new key at day 100 restarts the clock, so the older key is still seen at day 250.

## Relationships
Imports `hasSeenTour`, `markTourSeen` and `tourSeenKey` from `@/infrastructure/tour-seen.ts` (the `@` alias for `src`), the only module it tests. It has no graph neighbors.

## Notes
- The storage key is `toursSeen`. The tests write to it directly to simulate damaged or malformed data. Its stored shape is `{ savedAt, keys }`.
- Both `hasSeenTour` and `markTourSeen` accept an optional second argument, the current time in milliseconds. The expiry tests use it to avoid fake timers.
- Corrupt or invalid data never throws. It is treated as an empty record.
