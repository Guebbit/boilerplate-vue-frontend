---
source: tests/unit/scripts/ci/known-until.spec.ts
source_sha256: 5fb5cf24500714ac7192a1b3fae266cbc3855175464a7890d986ce8407959c41
context_sha256: 7e89af3fa152f886284aaf2ca6f796bfbd99bbedb18e7bf45c8fae3906d322ab
generated_at: 2026-12-19T04:45:16.366361+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/scripts/ci/known-until.spec.ts

## Purpose
Vitest unit tests for `scripts/ci/known-until.ts`. They pin down which written-down expiry dates the script reads out of files, and when a date produces a warning or a failure.

## Key elements
- **`describe('expiriesIn')`**: one test, checking that `expiriesIn(fileName, text)` extracts these entries:
  - a `Review by: YYYY-MM-DD` line, labeled `<file>: Review by`;
  - rows in a table whose header column is `Review by`, labeled `<file>: <package>` with the backticks stripped (for example `vite 5.4`, `x/net`);
  - a `# known-until: YYYY-MM-DD` comment, labeled `<file>: known-until`.

  A second table with no `Review by` column (`Package | Note`) is ignored, even though it holds a date.
- **`at(date)`**: a local helper that builds a single expiry entry (`{ label: 'f: x', date }`) for the `judgeExpiries` tests.
- **`describe('judgeExpiries')`**: calls `judgeExpiries(expiries, today)` with a fixed today of `2026-12-31`. It returns `{ failures, warnings }`. The tests cover four cases:
  - A date more than 14 days ahead (`2027-01-15`) gives no failures and no warnings.
  - A date exactly 14 days ahead (`2027-01-14`) warns with `f: x: expires on 2027-01-14 (14 days).`. The day itself (`2026-12-31`) also warns.
  - A date one day past (`2026-12-30`) fails with `f: x: expired on 2026-12-30. Fix it, or renew the date on purpose.`.
  - A value that is not a date (`soon`) fails with `f: x: "soon" is not a YYYY-MM-DD date`. It is not silently passed.

## Relationships
- Imports `expiriesIn` and `judgeExpiries` from `scripts/ci/known-until.ts`, the only code under test.
- `tests/cross-cutting/design-tokens.spec.ts` and `tests/unit/ui/legal-placeholder.spec.ts` are listed as graph neighbors. This file does not import or call them.

## Notes
- The tests pass `today` as an explicit string, so they don't depend on the system clock.
- The warning window is inclusive at 14 days. Expiry is judged strictly after the date, so the date itself still only warns.
