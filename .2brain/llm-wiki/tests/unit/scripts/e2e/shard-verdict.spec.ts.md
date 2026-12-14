---
source: tests/unit/scripts/e2e/shard-verdict.spec.ts
source_sha256: 5cb41cab7377cc02d001f78a04180d15cb147bdd13015c6a0cc0d9746605259f
context_sha256: 732da06d6439dddc03e60694135267ade9b628f795ae08a8e9ffff7fdf2d9289
generated_at: 2026-12-14T09:19:15.277976+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/scripts/e2e/shard-verdict.spec.ts

## Purpose
Vitest unit tests for `scripts/e2e/shard-verdict.ts`. They pin the rule that an E2E shard passes only when it exited 0, was not killed by a signal, and Cypress reported every assigned spec as finished.

## Key elements
- `healthy` — baseline `ShardOutcome` (`code: 0`, `signal: null`, `hung: false`, `quietMinutes: 10`, `assigned: 2`, `ran: 2`). Each test overrides one field.
- `describe('judgeShard')` — checks the verdict for each failure mode:
  - A clean run returns `{ ok: true }`.
  - A non-zero exit returns `reason: 'exit code 1'`.
  - A signal fails even when the exit code is 0 (`'ended by signal SIGKILL'`).
  - A hung shard is reported as `HUNG: no output for 10 min…`, and this takes precedence over the signal produced by the kill.
  - `ran < assigned` returns a reason matching `only 1 of 2 specs ran`.
  - An exit 0 with no summary output at all (`countFinishedSpecs('')`) fails.
- `describe('countFinishedSpecs')` — checks how spec rows are counted in Cypress's "Run Finished" summary table:
  - One row is counted per spec, whatever its result (pass, fail or skipped).
  - Rows with durations in milliseconds (`962ms`) are counted.
  - ANSI colour-coded output, as printed by CI, is counted.
  - A name wrapped over two lines counts once.
  - Two rows with the same truncated name count twice.
  - Only the table after the last `(Run Finished)` marker is counted.
  - The totals row and `Running:` lines are ignored.

## Relationships
Imports `judgeShard`, `countFinishedSpecs` and the `ShardOutcome` type from `scripts/e2e/shard-verdict.ts`, the only module under test. It has no other dependencies besides `vitest`.

## Notes
- Failure-case assertions on `reason` cast the verdict to `{ reason: string }` and use regex matches, so only the leading text of the `HUNG` and "only N of M" messages is pinned.
- The summary fixtures are hand-written approximations of Cypress's box-drawn table output, including the Unicode status glyphs `✔`, `✖` and `−`.
