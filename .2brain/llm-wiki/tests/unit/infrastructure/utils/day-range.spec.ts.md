---
source: tests/unit/infrastructure/utils/day-range.spec.ts
generated_at: 2026-12-19T06:40:15.315791+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/infrastructure/utils/day-range.spec.ts

## Purpose
Vitest spec for the day-to-instant rule behind the staff lists' date filters. It checks that a calendar day (`YYYY-MM-DD`) is read as its first and last instant, and that text which is not a real day yields no filter at all.

## Key elements
- **`startOfDayInstant` tests**: for `'2026-03-05'`, the result parsed as a `Date` equals local midnight (`new Date(2026, 2, 5, 0, 0, 0, 0)`).
- **`endOfDayInstant` tests**:
  - For `'2026-03-05'`, the result equals the last local millisecond, `23:59:59.999`, and still falls on day 5.
  - A leap day (`'2024-02-29'`) is kept and stays on day 29.
- **`describe.each` over `start` and `end`**: runs the same cases against both functions. Each of `undefined`, `''`, `'abc'`, `'2026-02-30'`, `'2025-02-29'`, `'2026-13-01'` and `'2026-3-5'` must return `undefined`.

## Relationships
The dependency graph lists no neighbors for this file. It imports `startOfDayInstant` and `endOfDayInstant` from `@/infrastructure/utils/day-range.ts`, the module under test.

## Notes
- Expectations are built from local-time `Date` components, so the functions use the local timezone, not UTC.
- The tests parse the returned value with `new Date(x ?? '')`. This means the functions return a string or `undefined`, and the string is parseable by `Date`. The exact string format is not asserted.
- Invalid input covers more than nonsense text. Impossible dates (Feb 30, Feb 29 in a non-leap year, month 13) and non-zero-padded dates (`2026-3-5`) are all rejected.
