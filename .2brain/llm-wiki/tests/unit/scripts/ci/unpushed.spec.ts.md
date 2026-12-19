---
source: tests/unit/scripts/ci/unpushed.spec.ts
source_sha256: 6bf1062e196f195090a966cd069de03899682ecd6a76bd3ce34a60ce0e84a887
context_sha256: 5c5b2f983bf72fe1adeeb12fee02f4688334b81bfa17db4a6c69c3b2f69d6540
generated_at: 2026-12-19T04:45:24.694522+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/scripts/ci/unpushed.spec.ts

## Purpose
Unit tests for `unpushedWarning` from `scripts/ci/unpushed.ts`. The function decides when commits that exist locally but not on origin are old enough to warrant a warning.

## Key elements
- `NOW`: fixed reference time (`2026-12-16T12:00:00Z`, in milliseconds) passed to `unpushedWarning`, which keeps the tests deterministic.
- `hoursAgo(hours)`: helper that returns a timestamp `hours` before `NOW`, in **seconds**. The tests treat commit timestamps as seconds and `NOW` as milliseconds.
- Test cases for `unpushedWarning(timestamps, now)`:
  - An empty list yields no warning (`toBeUndefined`).
  - If the oldest commit is 23.9 hours old, there is no warning (`toBeUndefined`).
  - With commits 30, 24 and 1 hours old, it returns exactly `'3 commit(s) not on origin, the oldest 30 h old: push the branch.'`.
  - Input order doesn't matter. With `[1h, 25h]`, the message contains `the oldest 25 h old`.

## Relationships
- Imports `unpushedWarning` from `scripts/ci/unpushed.ts`, the only module under test.

## Notes
- The warning threshold is 24 hours, judged by the oldest commit. The tests show silence at 23.9 h and a warning when the oldest commit is 25 h or 30 h old. The exact 24 h boundary is not tested as the oldest commit, since the 24 h commit in the warning test isn't the oldest one.
- The warning message reports the commit count and the oldest age in whole hours. Only exact-hour ages are tested, so rounding behaviour isn't covered.
