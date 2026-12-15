---
source: tests/unit/scripts/e2e/shard-verdict.spec.ts
source_sha256: 5cb41cab7377cc02d001f78a04180d15cb147bdd13015c6a0cc0d9746605259f
context_sha256: 732da06d6439dddc03e60694135267ade9b628f795ae08a8e9ffff7fdf2d9289
generated_at: 2026-12-14T12:35:20.975333+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/scripts/e2e/shard-verdict.spec.ts

## Purpose
Vitest unit tests for `scripts/e2e/shard-verdict.ts`. They pin down the rule that a Cypress e2e shard passes only when it exited 0, was not killed, and Cypress reported every assigned spec as finished.

## Key elements
- `healthy` — a baseline `ShardOutcome` (`code: 0`, no signal, not hung, `quietMinutes: 10`, 2 assigned, 2 ran). Each test overrides one field.
- `describe('judgeShard')` — checks the verdicts:
  - A clean exit with all specs run gives `{ ok: true }`.
  - A non-zero exit gives `reason: 'exit code N'`.
  - A signal gives `'ended by signal SIGKILL'`, even when the exit code is 0.
  - A hung shard is reported as `HUNG: no output for 10 min…`, and this takes precedence over the signal the kill produced.
  - `ran < assigned` with exit 0 fails with `only 1 of 2 specs ran`.
  - Exit 0 with no summary output (`countFinishedSpecs('')`) fails.
- `describe('countFinishedSpecs')` — parses Cypress's "Run Finished" summary table using a sample `summary` string:
  - Counts one row per spec regardless of result (pass, fail or skipped).
  - Counts rows whose duration is printed in milliseconds.
  - Counts rows in colour-coded (ANSI) output.
  - Counts a wrapped two-line name once.
  - Counts two rows with the same truncated name twice.
  - Counts only the table after the last `(Run Finished)` marker.
  - Ignores the totals row and `Running:` lines, so `Running:` lines alone count 0.

## Relationships
Imports `judgeShard`, `countFinishedSpecs` and the `ShardOutcome` type from `scripts/e2e/shard-verdict.ts`, the only module under test. Nothing is mocked.

## Notes
- Verdict precedence, as implied by the tests: hung, then signal, then exit code. The "fewer specs ran" check applies to an exit 0 that was otherwise clean.
- Some assertions only check the `reason` with regexes (`/^HUNG: no output for 10 min/`, `/only 1 of 2 specs ran/`), so the exact wording after those prefixes is not pinned.
