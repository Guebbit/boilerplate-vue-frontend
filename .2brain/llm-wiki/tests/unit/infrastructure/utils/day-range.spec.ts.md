---
source: tests/unit/infrastructure/utils/day-range.spec.ts
source_sha256: 2d3ef907d20dcafca68c67f08acb6900f5a1087977c2b489b31afff69bb5e63a
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-24T23:30:38.997059+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/infrastructure/utils/day-range.spec.ts

## Purpose
Vitest spec for the day-to-instant rule behind the staff lists' date filters. A calendar day string (`YYYY-MM-DD`) is read as its first and last instant, and any text that is not a real day yields no filter (`undefined`).

## Key elements
- `startOfDayInstant` tests: `'2026-03-05'` resolves to local midnight (`new Date(2026, 2, 5, 0, 0, 0, 0)`).
- `endOfDayInstant` tests:
  - `'2026-03-05'` resolves to the last local millisecond (23:59:59.999), and the date is still the 5th.
  - `'2024-02-29'` (leap day) is kept, so its date stays 29.
- Invalid-input suite: `describe.each` over both functions (`start`, `end`) with `it.each` over `undefined`, `''`, `'abc'`, `'2026-02-30'`, `'2025-02-29'`, `'2026-13-01'` and `'2026-3-5'`. Each must return `undefined`.

## Relationships
No graph neighbors. The spec's only dependency is the unit under test, `startOfDayInstant` and `endOfDayInstant`, imported from `@/infrastructure/utils/day-range.ts`.

## Notes
- Expectations are built with the local-time `Date` constructor, so the tests assume local-timezone semantics. The `?? ''` fallbacks in the assertions only satisfy the `string | undefined` return type.
- Rejected inputs include calendar-invalid dates (Feb 30, Feb 29 in a non-leap year, month 13) and non-zero-padded dates (`2026-3-5`), so the format is strict.
