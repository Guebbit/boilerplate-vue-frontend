---
source: tests/unit/infrastructure/tour-seen.spec.ts
source_sha256: 4acf3ad6daacf5135a2a677d856884cacdfde0d2f412a194a89252a96ba7eb86
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-24T23:30:30.647660+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/infrastructure/tour-seen.spec.ts

## Purpose
Vitest unit tests for `tour-seen.ts` (imported as `@/infrastructure/tour-seen.ts`), which records that a browser has already shown a given onboarding tour. The tests cover how keys are built, how they are stored in a single `localStorage` record, the cap on stored keys, expiry after six months, and tolerance of damaged data.

## Key elements
- **`beforeEach`**: clears `localStorage` so every test starts clean.
- **`tourSeenKey` tests**:
  - The key differs by account, tour and version.
  - A guest (`undefined` account) gets the key `guest:welcome:1`, never an account id.
- **`markTourSeen` / `hasSeenTour` tests**:
  - A marked key is remembered, and only that exact key.
  - Bumping the version makes the tour count as unseen.
  - Adding a new key keeps earlier ones, and repeating a key doesn't duplicate it.
  - Marking 45 keys drops the oldest (`tour0`) and keeps the newest (`tour44`). This implies a cap below 45, but the test doesn't state the exact number.
  - A malformed JSON record under the `toursSeen` storage key reads as empty without throwing, and a later `markTourSeen` works normally.
  - A parameterized `it.each` shows that a record is ignored if it is not an object with the expected shape. The three cases are an object with no `savedAt`/`keys`, a record with no time, and a record whose `keys` isn't a list.
  - Expiry: a record is still valid at 182 days and gone at 184 days after its last change. Marking a new key at day 100 restarts the clock, so the older key is still seen at day 250.

## Relationships
It imports `hasSeenTour`, `markTourSeen` and `tourSeenKey` from `@/infrastructure/tour-seen.ts`, the only module under test. It has no other graph neighbors.

## Notes
- `hasSeenTour` and `markTourSeen` take an optional timestamp argument (`now`, in ms) as their last parameter. The tests use it to simulate time passing instead of using fake timers.
- The storage format is visible from the tests: a `toursSeen` entry shaped like `{ savedAt, keys: string[] }`.
