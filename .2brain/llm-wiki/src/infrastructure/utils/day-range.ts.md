---
source: src/infrastructure/utils/day-range.ts
source_sha256: f43beac95d04843228f0cdb8c6d4c0087226d45a0c396dc28ce804e4b8b41ab3
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-14T10:01:18.147547+00:00
model: claude-code:claude-sonnet-5-5
---

# src/infrastructure/utils/day-range.ts

## Purpose
Converts a calendar day string (`YYYY-MM-DD`, as held by a date input or carried in a URL) into the first or last instant of that day. It supports the staff lists' `…From` / `…To` filters, which take instants inclusive at both ends. The module is pure, and days are interpreted in the browser's local time zone, not the server's.

## Key elements
- `startOfDayInstant(day)` – returns the ISO 8601 UTC string for local `00:00:00.000` of the day, or `undefined` if the input is not a real day. This is the inclusive lower bound for "from this day".
- `endOfDayInstant(day)` – returns the ISO 8601 UTC string for local `23:59:59.999` of the day, or `undefined` if the input is not a real day. This is the inclusive upper bound for "up to this day".
- `atTime` (internal) – validates `day` against `DAY_PATTERN` (`^\d{4}-\d{2}-\d{2}$`), builds a local `Date` at the given time, and returns `undefined` if the day is invalid.

## Relationships
No dependency-graph neighbors. The file has no imports and is self-contained.

## Notes
- Both exports accept `string | undefined`. Empty strings, `undefined`, non-matching text such as `abc`, and impossible dates such as `2026-02-30` all return `undefined`.
- Impossible days are detected by checking that the constructed `Date` still has the same month and day-of-month. `Date` would otherwise roll the value into the next month.
- The end bound is the last millisecond (`23:59:59.999`), not midnight of the following day.
- Because days are read in the browser's local zone, a viewer far from the server's zone can see different day boundaries than the server uses.
