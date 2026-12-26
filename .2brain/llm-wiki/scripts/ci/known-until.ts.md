---
source: scripts/ci/known-until.ts
source_sha256: 04892d84100e5f9f6507be1edf4e2a0d3483e6c14bebb1095101f0699316ddc3
context_sha256: e9e1021c5ed4039d7a116faad743ff518abcffc2b8eab039163057e284f4f613
generated_at: 2026-12-24T23:14:32.236278+00:00
model: claude-code:claude-sonnet-5-5
---

# scripts/ci/known-until.ts

## Purpose
A CI script (`npm run check:expiry`) that scans the repo for dates written down as "look again by this day" (ignored vulnerability findings, review-by exceptions). It warns 14 days before a date and fails once it has passed. Renewing a date therefore has to be a deliberate commit.

## Key elements
- `Expiry` (interface): one found date, with a `label` (`file: what`) to locate the line and a `date` (`YYYY-MM-DD`, UTC).
- `expiriesIn(file, text)`: parses a file's text and returns its `Expiry[]` in file order. It recognizes three forms:
  - `# known-until: <date>` lines.
  - `Review by: <date>` lines. A trailing period is tolerated.
  - Markdown table rows whose last column is headed `Review by`. A row counts only after that header row and only if its last cell looks like a date. The label uses the first cell with backticks stripped. The table state resets on any line that doesn't start with `|`.
- `judgeExpiries(entries, today)`: returns `{ failures, warnings }`.
  - A date that isn't `YYYY-MM-DD` (or doesn't parse) is a failure.
  - A date before today is a failure.
  - A date 0–14 days ahead is a warning.
- Entry-point block: runs only when the script is invoked as `known-until.ts`. It reads every `.github/grype/*.yaml` (if that directory exists) plus a hard-coded Markdown file path (`docs/build/dependency-vetting.md`). It prints warnings with `console.warn` and failures with `console.error`, then prints a count of dates read. The exit code is 1 if there are any failures.

## Relationships
- `tests/unit/scripts/ci/known-until.spec.ts` imports `expiriesIn` and `judgeExpiries` directly. The entry-point guard keeps the import from touching the repo.
- `scripts/ci/licence-check.ts` is a related CI script. The file shows no direct interaction with it.

## Notes
- The header says the frontend carries a byte-identical copy of this file. Keep the two in sync.
- The Markdown path is read unconditionally with `readFileSync`, unlike the grype directory, which is checked with `existsSync` first. If that file is absent in a given repo, the run would throw.
- If no dates are found at all, the run fails with "no date found: the sweep reads nothing". This guards against the parsers silently matching nothing.
- Dates are compared in UTC. Today is taken from `new Date().toISOString()`.
- The entry-point check uses `path.basename(process.argv[1])`, and the repo root is resolved as `../..` from the script's directory.
