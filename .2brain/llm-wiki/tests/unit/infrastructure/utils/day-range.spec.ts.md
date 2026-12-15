---
source: tests/unit/infrastructure/utils/day-range.spec.ts
generated_at: 2026-12-15T05:35:09.654913+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/infrastructure/utils/day-range.spec.ts

## Purpose
Vitest spec for the day-to-instant rule behind the staff lists' date filters. A calendar day (`YYYY-MM-DD`) is read as its first and last instant, and text that is not a real day yields no filter at all.

## Key elements
- `describe('startOfDayInstant')`: checks that `startOfDayInstant('2026-03-05')` is local midnight of that day (`new Date(2026, 2, 5, 0, 0, 0, 0)`).
- `describe('endOfDayInstant')`:
  - Checks that `endOfDayInstant('2026-03-05')` is the last local millisecond (23:59:59.999) and is still on day 5.
  - Checks that a leap day (`2024-02-29`) is kept.
- `describe.each` over `startOfDayInstant` and `endOfDayInstant`: for each of `undefined`, `''`, `'abc'`, `'2026-02-30'`, `'2025-02-29'`, `'2026-13-01'` and `'2026-3-5'`, the function returns `undefined`.

## Relationships
The dependency graph lists no neighbors for this file. It imports `startOfDayInstant` and `endOfDayInstant` from `@/infrastructure/utils/day-range.ts`, the only code under test. Both functions are passed to `new Date(...)` in the tests, so they return date-parseable values.

## Notes
- Expectations are built from local-time `Date` constructors, so the tests assert local-timezone behavior, not UTC.
- Invalid input means the function returns `undefined`. This covers missing or empty values, non-dates, impossible calendar dates (Feb 30, non-leap Feb 29, month 13), and non-zero-padded dates such as `2026-3-5`.
