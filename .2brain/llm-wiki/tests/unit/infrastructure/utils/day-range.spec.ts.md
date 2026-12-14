---
source: tests/unit/infrastructure/utils/day-range.spec.ts
generated_at: 2026-12-14T09:08:19.731385+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/infrastructure/utils/day-range.spec.ts

## Purpose
Vitest spec for `startOfDayInstant` and `endOfDayInstant`, the helpers behind the staff lists' date filters. It pins down the rule that a calendar day string becomes its first and last instant, and that text which is not a real day yields no filter (`undefined`).

## Key elements
- **`startOfDayInstant` test**: `'2026-03-05'` must equal local midnight (`new Date(2026, 2, 5, 0, 0, 0, 0)`).
- **`endOfDayInstant` tests**:
  - `'2026-03-05'` must equal the last local millisecond (`23:59:59.999`), and the resulting date must still be the 5th.
  - `'2024-02-29'` (a leap day) must stay on the 29th.
- **`describe.each` over `start` and `end`**: runs both functions against invalid inputs and expects `undefined`. The inputs are `undefined`, `''`, `'abc'`, `'2026-02-30'`, `'2025-02-29'`, `'2026-13-01'` and `'2026-3-5'`.

## Relationships
The graph lists no neighbors for this file. It imports `startOfDayInstant` and `endOfDayInstant` from `@/infrastructure/utils/day-range.ts`, the only module under test, and uses `vitest` for `describe`, `it` and `expect`.

## Notes
- Expected values are built with local-time `Date` constructors, so the tests assume the instants are local-time based, not UTC.
- Results are wrapped in `new Date(... ?? '')`, so the functions return something `Date` can parse, probably an ISO string, or `undefined`. The spec doesn't show the exact type.
- Invalid cases cover impossible calendar dates (Feb 30, non-leap Feb 29, month 13) as well as the non-zero-padded `'2026-3-5'`, so the format is strict.
