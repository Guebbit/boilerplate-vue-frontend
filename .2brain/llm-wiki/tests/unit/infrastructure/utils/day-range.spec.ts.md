---
source: tests/unit/infrastructure/utils/day-range.spec.ts
source_sha256: 2d3ef907d20dcafca68c67f08acb6900f5a1087977c2b489b31afff69bb5e63a
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-24T23:56:14.443377+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/infrastructure/utils/day-range.spec.ts

## Purpose
Vitest spec for the day-to-instant rule behind the staff lists' date filters. A calendar day string is read as the first and last instant of that day, and a text that isn't a real day yields no filter (`undefined`).

## Key elements
- **`startOfDayInstant` tests**: for `'2026-03-05'`, the result parses to local midnight (`new Date(2026, 2, 5, 0, 0, 0, 0)`).
- **`endOfDayInstant` tests**:
  - For `'2026-03-05'`, the result is the last local millisecond (23:59:59.999), and its date is still the 5th.
  - `'2024-02-29'` keeps the leap day (date is 29).
- **`describe.each` over `start` and `end`**: runs both functions against invalid input and expects `undefined` for each of these:
  - `undefined`
  - `''`
  - `'abc'`
  - `'2026-02-30'`
  - `'2025-02-29'` (non-leap year)
  - `'2026-13-01'`
  - `'2026-3-5'` (not zero-padded)

## Relationships
This file has no graph neighbors. It imports `startOfDayInstant` and `endOfDayInstant` from `@/infrastructure/utils/day-range.ts`, the module under test, but that module is not listed as a dependency-graph neighbor.

## Notes
- Expectations are built with the local-time `Date` constructor, so the tests check local-timezone boundaries rather than UTC.
- The return value is parsed with `new Date(... ?? '')`, which means the functions return something `Date` can parse (an instant string). The exact format isn't asserted.
- Invalid-input cases include both impossible calendar dates and malformed formats, so the parser is strict about `YYYY-MM-DD`.
