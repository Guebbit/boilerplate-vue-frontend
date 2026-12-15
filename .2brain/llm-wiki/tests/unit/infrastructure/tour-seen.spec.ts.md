---
source: tests/unit/infrastructure/tour-seen.spec.ts
generated_at: 2026-12-15T05:35:01.485494+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/infrastructure/tour-seen.spec.ts

## Purpose
Vitest unit tests for `src/infrastructure/tour-seen.ts`, the record of which onboarding tours a browser has already shown. The tests pin down how keys are built, how they are stored in a single `localStorage` record, how that record is capped and expired, and that a damaged record is tolerated.

## Key elements
- **`beforeEach`**: clears `localStorage` before every test.
- **`tourSeenKey` tests**:
  - The key differs by account, tour and version.
  - A guest (account `undefined`) gets the key `guest:welcome:1`, never an account id.
- **`markTourSeen` / `hasSeenTour` tests**:
  - A marked key is remembered, and only that key.
  - Bumping the version makes the tour count as unseen again.
  - Adding a key keeps earlier ones, and marking a repeat does not duplicate it.
  - The record is capped. After 45 marks, the oldest key (`a:tour0:1`) is gone and the newest (`a:tour44:1`) remains.
  - A malformed JSON record under the `toursSeen` key reads as empty and doesn't throw. A later `markTourSeen` works normally.
  - A parameterized `it.each` checks that structurally invalid records are ignored: a non-record object, a record with no time, and a record whose `keys` is not a list.
  - Expiry: a record is forgotten about six months after its last change (true at day 182, false at day 184). A later `markTourSeen` restarts the clock.

## Relationships
It imports `hasSeenTour`, `markTourSeen` and `tourSeenKey` from `src/infrastructure/tour-seen.ts` (via the `@/infrastructure/tour-seen.ts` alias), the only module under test. The graph lists no neighbors for this file.

## Notes
- `hasSeenTour` and `markTourSeen` take an optional time argument in milliseconds (for example `markTourSeen('a:one:1', 0)` and `hasSeenTour(key, 2)`). This lets tests control the clock without fake timers.
- The storage key is `toursSeen`, and the stored record has `savedAt` and `keys` fields. Tests depend on these names when they write raw values.
- The tests don't pin the cap to a number. They only show that 45 marks push out the first key.
