---
source: tests/unit/infrastructure/tour-seen.spec.ts
generated_at: 2026-12-19T04:42:53.062798+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/infrastructure/tour-seen.spec.ts

## Purpose
Vitest unit tests for `src/infrastructure/tour-seen.ts`, which records that a browser has already shown a given tour. The tests cover how keys are built, how they persist in a single `localStorage` record, the cap on stored keys, six-month expiry, and tolerance of damaged data.

## Key elements
- `beforeEach` clears `localStorage` so every test starts clean.
- `tourSeenKey` tests:
  - The key differs by account, tour and version.
  - A guest (`undefined` account) gets the key `guest:welcome:1`, never an account id.
- `markTourSeen` / `hasSeenTour` tests:
  - A marked key is remembered, and other accounts' keys are not.
  - A bumped version counts as unseen, so the tour shows once more.
  - Adding keys keeps earlier ones, and marking a key twice does not duplicate it.
  - Once 45 keys have been marked, the oldest (`a:tour0:1`) is dropped and the newest (`a:tour44:1`) is kept.
  - A malformed JSON record under the `toursSeen` storage key reads as empty and does not throw. A later `markTourSeen` then works normally.
  - Structurally invalid records are ignored, via `it.each`. These are an object that is not a record, a record without a time, and a record whose `keys` is not a list.
  - Expiry is tested with an injected "now" timestamp. A record is still valid at 182 days and gone at 184 days. A new `markTourSeen` at day 100 restarts the clock, so the older key is still seen at day 250.

## Relationships
It has no graph neighbors. It imports only `hasSeenTour`, `markTourSeen` and `tourSeenKey` from the module under test, `src/infrastructure/tour-seen.ts`.

## Notes
- The record lives under the `localStorage` key `toursSeen`. Its shape, as the tests show, is `{ savedAt, keys: string[] }`.
- `hasSeenTour` and `markTourSeen` take an optional timestamp argument (`hasSeenTour(key, now)`, `markTourSeen(key, now)`), which the tests use to simulate time passing.
- The exact cap value is not stated. The test only shows that 45 marks push out the first key.
