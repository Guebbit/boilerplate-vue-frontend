---
source: tests/unit/scripts/e2e/shard-verdict.spec.ts
source_sha256: 83969b9798fc42b708dcef1870dc4801fde5dd111974a74cf1755ad355c492ee
context_sha256: 732da06d6439dddc03e60694135267ade9b628f795ae08a8e9ffff7fdf2d9289
generated_at: 2026-12-24T23:59:27.838680+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/scripts/e2e/shard-verdict.spec.ts

## Purpose
Vitest unit tests for `scripts/e2e/shard-verdict.ts`. They pin the rule that an E2E shard passes only when it exited 0, was not killed by a signal, and Cypress reported every assigned spec as finished.

## Key elements
- `healthy` — a baseline `ShardOutcome` (code 0, no signal, not hung, `quietMinutes: 10`, 2 assigned, 2 ran). Each test overrides one field.
- `describe('judgeShard')` — covers these cases:
  - A clean exit with all specs run returns `{ ok: true }`.
  - A non-zero exit returns `reason: 'exit code 1'`.
  - A signal fails the shard even when the code is 0 (`'ended by signal SIGKILL'`).
  - `hung: true` is reported as `HUNG: no output for 10 min…`. It takes precedence over the signal the kill produced.
  - Exit 0 with `ran < assigned` fails with `only 1 of 2 specs ran`.
- `describe('countFinishedSpecs')` — parses Cypress's `(Run Finished)` summary table. It runs against a sample `summary` of three rows (pass, fail, skipped), and these cases:
  - Counts one row per spec regardless of result.
  - Counts rows timed in milliseconds (e.g. `962ms`).
  - Handles ANSI colour codes, as a CI runner prints them.
  - Counts a name wrapped over two lines once.
  - Counts two rows with the same truncated name twice.
  - Counts only the table after the last `(Run Finished)` marker.
  - Ignores `Running:` lines, returning 0.

## Relationships
Imports `judgeShard`, `countFinishedSpecs` and the `ShardOutcome` type from `scripts/e2e/shard-verdict.ts`. That module is the only code under test.

## Notes
- A hung shard is reported as `HUNG` even though `code` is `null` and `signal` is `SIGKILL`. The hang check comes before the signal check.
- The fixtures use box-drawing table rows, so the tests depend on Cypress's summary format. Spec rows are recognised by their result icon, and wrapped continuation lines are not counted.
- Verdict `reason` strings are asserted with regexes in some tests and with exact equality in others.
