---
source: tests/unit/infrastructure/utils/day-range.spec.ts
generated_at: 2026-12-14T12:23:43.163172+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/infrastructure/utils/day-range.spec.ts

## Purpose
Vitest spec for the day-to-instant rule behind the staff lists' date filters. It checks that a calendar day (`YYYY-MM-DD`) is read as its first and last instant, and that text which is not a real day yields no filter at all.

## Key elements
- **`startOfDayInstant` tests**: `'2026-03-05'` must resolve to local midnight (`new Date(2026, 2, 5, 0, 0, 0, 0)`).
- **`endOfDayInstant` tests**:
  - `'2026-03-05'` must resolve to the last local millisecond (`23:59:59.999`), and the date must still be the 5th.
  - `'2024-02-29'` (a leap day) must stay on the 29th.
- **Invalid-day tests** (`describe.each` over `start` and `end`, then `it.each` over inputs): both functions must return `undefined` for `undefined`, `''`, `'abc'`, `'2026-02-30'`, `'2025-02-29'`, `'2026-13-01'` and `'2026-3-5'`.

## Relationships
The dependency graph lists no neighbors for this file. In the source, it imports `startOfDayInstant` and `endOfDayInstant` from `@/infrastructure/utils/day-range.ts`, the module under test.

## Notes
- Expected values are built with the local-time `Date` constructor, so the assertions are timezone-relative. They compare local midnight and local end of day, not UTC.
- The functions return something `new Date(...)` accepts, and `?? ''` in the tests handles the possible `undefined`. The spec doesn't show the exact return type.
- Rejected inputs include impossible dates (Feb 30, non-leap Feb 29, month 13) and non-zero-padded dates (`'2026-3-5'`), so the format is strict.
