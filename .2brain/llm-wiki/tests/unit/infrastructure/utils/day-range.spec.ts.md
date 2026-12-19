---
source: tests/unit/infrastructure/utils/day-range.spec.ts
generated_at: 2026-12-19T04:43:01.518133+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/infrastructure/utils/day-range.spec.ts

## Purpose
Vitest spec for the day-to-instant rule behind the staff lists' date filters. A calendar day string is read as its first and last instant. Text that is not a real day yields no instant, so it acts as no filter.

## Key elements
- `startOfDayInstant` tests: `'2026-03-05'` resolves to local midnight (`new Date(2026, 2, 5, 0, 0, 0, 0)`).
- `endOfDayInstant` tests:
  - `'2026-03-05'` resolves to the last local millisecond of the day (23:59:59.999), and the date is still the 5th.
  - The leap day `'2024-02-29'` is preserved (date stays 29).
- `describe.each` over `start` and `end` bounds: both functions return `undefined` for each of these inputs:
  - `undefined`
  - `''`
  - `'abc'`
  - `'2026-02-30'`
  - `'2025-02-29'` (non-leap year)
  - `'2026-13-01'`
  - `'2026-3-5'` (not zero-padded)

## Relationships
This file has no graph neighbors. It imports `startOfDayInstant` and `endOfDayInstant` from `@/infrastructure/utils/day-range.ts`, the module under test.

## Notes
- Expectations are built from local-time `Date` constructors, so the tests check local-day boundaries and not UTC ones.
- The functions return something `new Date(...)` accepts (the tests wrap results as `new Date(x ?? '')`). The spec does not show the concrete return type, beyond being `undefined` for invalid input.
- Only strict zero-padded `YYYY-MM-DD` input is shown as valid. Impossible dates (`2026-02-30`, `2025-02-29`) and out-of-range months are rejected, not rolled over.
