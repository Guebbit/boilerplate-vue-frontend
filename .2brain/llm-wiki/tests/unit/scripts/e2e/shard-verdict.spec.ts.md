---
source: tests/unit/scripts/e2e/shard-verdict.spec.ts
source_sha256: 83969b9798fc42b708dcef1870dc4801fde5dd111974a74cf1755ad355c492ee
context_sha256: 732da06d6439dddc03e60694135267ade9b628f795ae08a8e9ffff7fdf2d9289
generated_at: 2026-12-24T23:32:19.729460+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/scripts/e2e/shard-verdict.spec.ts

## Purpose
Vitest unit tests for `scripts/e2e/shard-verdict.ts`. They pin the rule that an E2E shard passes only when it exited 0, was not killed, and Cypress reported every assigned spec as finished.

## Key elements
- **`healthy`**: a baseline `ShardOutcome` (`code: 0`, `signal: null`, `hung: false`, `quietMinutes: 10`, `assigned: 2`, `ran: 2`). Each test overrides one field.
- **`describe('judgeShard')`**: checks the verdicts below.
  - A clean exit with all specs run gives `{ ok: true }`.
  - A non-zero exit fails with `reason: 'exit code 1'`.
  - A signal fails with `'ended by signal SIGKILL'`, even if the wrapper exited 0.
  - A hung shard (`code: null`, `signal: 'SIGKILL'`, `hung: true`) fails with a reason starting `HUNG: no output for 10 min`. The hang reason takes precedence over the signal the kill produced.
  - Exit 0 with `ran < assigned` fails with a reason matching `only 1 of 2 specs ran`.
- **`describe('countFinishedSpecs')`**: parses Cypress's end-of-run summary text and counts spec rows. It covers these cases:
  - It counts one row per spec whatever the result (pass, fail or skipped).
  - It counts rows whose duration is printed in milliseconds (`962ms`).
  - It counts rows in ANSI colour-coded output.
  - A name wrapped over two lines counts once.
  - Two rows with the same truncated name count as two.
  - Only the table after the last `(Run Finished)` marker is counted.
  - Totals rows and `Running:` lines are ignored (a bare `Running:` line gives 0).

## Relationships
Imports `judgeShard`, `countFinishedSpecs` and the `ShardOutcome` type from `scripts/e2e/shard-verdict.ts`, the only module under test. The tests don't mock anything.

## Notes
- Summary fixtures use Cypress's box-drawing table format (`│`, `✔`, `✖`, `−`). The parser is tested against that layout.
- Some verdict assertions cast the result to `{ reason: string }` and use regexes rather than exact strings, so the reason text is only partly pinned.
