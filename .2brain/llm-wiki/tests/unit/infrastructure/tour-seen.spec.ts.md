---
source: tests/unit/infrastructure/tour-seen.spec.ts
generated_at: 2026-12-14T09:08:11.255719+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/infrastructure/tour-seen.spec.ts

## Purpose
Vitest unit tests for `tour-seen.ts` in the infrastructure layer (imported as `@/infrastructure/tour-seen.ts`), which records that a browser has already shown a given tour. The tests pin down the behavior of that record: it is keyed by account, tour and version, stored as one `localStorage` record, capped in size, expiring after six months, and tolerant of damaged data.

## Key elements
- `beforeEach`: clears `localStorage` so each test starts empty.
- `tourSeenKey` tests:
  - The key differs by account, tour and version.
  - A guest (`undefined` account) gets the key `guest:welcome:1`, never an account id.
- `markTourSeen` / `hasSeenTour` tests:
  - A marked key is remembered, and only that exact key.
  - Bumping the version makes the tour count as unseen again.
  - Adding keys keeps earlier ones, and repeat marks don't duplicate.
  - After 45 marks, the oldest key (`a:tour0:1`) is dropped and the newest (`a:tour44:1`) is kept, so the cap is below 45.
  - A damaged `toursSeen` value (`{not json`) reads as empty, and a later `markTourSeen` works normally.
  - Records with the wrong shape are ignored: not a record, no time, or keys not a list. This is a parameterized `it.each` over raw `toursSeen` strings.
  - Expiry: a record marked at time 0 is still seen at day 182 but not at day 184. A later `markTourSeen` at day 100 restarts the clock, so `a:one:1` is still seen at day 250.

## Relationships
Imports `hasSeenTour`, `markTourSeen` and `tourSeenKey` from the module under test, `@/infrastructure/tour-seen.ts`. It has no graph neighbors.

## Notes
- The storage key is `toursSeen`, and the record's shape (`savedAt`, `keys`) is visible in the malformed-record cases.
- `markTourSeen` and `hasSeenTour` take an optional time argument in milliseconds as a last parameter, so the tests can control the clock without fake timers.
- The expiry window is measured from the record's last change, not from when each key was first added.
