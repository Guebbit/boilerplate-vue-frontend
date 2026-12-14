---
source: src/infrastructure/utils/day-range.ts
source_sha256: f43beac95d04843228f0cdb8c6d4c0087226d45a0c396dc28ce804e4b8b41ab3
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-14T08:13:17.131768+00:00
model: claude-code:claude-sonnet-5-5
---

# src/infrastructure/utils/day-range.ts

## Purpose
Converts a calendar day string (`YYYY-MM-DD`, as held by a date input or carried in a URL) into the first or last instant of that day. It supports the staff lists' `…From` / `…To` filters, which take instants that are inclusive at both ends. The module is pure, and days are interpreted in the browser's local time zone. The server's days follow its own zone, so the two differ only for a viewer far from the server.

## Key elements
- `startOfDayInstant(day)`: returns the ISO 8601 UTC string for local `00:00:00.000` of the day. This is the inclusive lower bound of "from this day". It returns `undefined` if the input is not a real day.
- `endOfDayInstant(day)`: returns the ISO 8601 UTC string for local `23:59:59.999` of the day. This is the inclusive upper bound of "up to this day". It returns `undefined` if the input is not a real day.
- `atTime` (private): validates the string against `DAY_PATTERN` (`/^(\d{4})-(\d{2})-(\d{2})$/`), builds a local `Date` at the given time, and returns `undefined` for non-matching or impossible days.

## Relationships
No graph neighbors. The module has no imports and is self-contained.

## Notes
- Both exports accept `string | undefined`. An empty string, `abc`, or `undefined` yields `undefined`.
- Impossible dates such as `2026-02-30` are rejected. `Date` would roll them into the next month, so `atTime` checks that the resulting month and day match the input.
- Output is UTC (`toISOString()`), but the day boundaries are computed in local time. The returned instants therefore depend on the runtime's time zone.
- The end of day is 23:59:59.999, so the upper bound is inclusive at millisecond precision.
