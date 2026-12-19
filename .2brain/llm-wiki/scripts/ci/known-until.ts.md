---
source: scripts/ci/known-until.ts
source_sha256: 04892d84100e5f9f6507be1edf4e2a0d3483e6c14bebb1095101f0699316ddc3
context_sha256: 5c9c1d2fda4161c4a08af5a8c0e2d1a72a4024ef0c934ed3635dca8bc6fb933d
generated_at: 2026-12-19T04:22:25.839981+00:00
model: claude-code:claude-sonnet-5-5
---

# scripts/ci/known-until.ts

## Purpose
A CI script (`npm run check:expiry`) that reads dates the repo has written down for revisiting, such as ignored security findings or exceptions with a "review by" day. It warns 14 days ahead and fails once a date has passed. Renewing a date therefore has to be a deliberate commit. The header says the frontend carries a byte-identical copy of this file.

## Key elements
- `Expiry` — interface with `label` (`file: what`, used to locate the line) and `date` (`YYYY-MM-DD`, UTC).
- `expiriesIn(file, text)` — parses one file's text and returns its `Expiry[]` in file order. It recognizes:
  - `# known-until: <date>` lines.
  - `Review by: <date>` lines. A trailing period is tolerated.
  - Markdown table rows whose last column is headed `Review by`. The label is the first cell with backticks removed. Rows count only while the current table has that header and the last cell looks like a date.
- `judgeExpiries(entries, today)` — returns `{ failures, warnings }`:
  - A failure is an entry that is not a valid `YYYY-MM-DD` date, or one that has already passed.
  - A warning is an entry expiring within `WARN_DAYS` (14) days, including today.
- Entry-point block — runs only when `process.argv[1]` has the basename `known-until.ts`. It does these steps:
  - Reads every `*.yaml` in `.github/grype/` (if the directory exists) plus a fixed Markdown documentation file.
  - Judges the entries against today's UTC date.
  - Prints warnings with `console.warn`, failures with `console.error`, and a count with `console.info`.
  - Sets `process.exitCode` to 1 if there are any failures.

## Relationships
- `tests/unit/scripts/ci/known-until.spec.ts` tests the two exported functions. The entry-point guard lets it import them without the script reading the repo.

## Notes
- Finding zero dates at all is itself a failure (`no date found: the sweep reads nothing`). This catches a parser or file layout that silently stops matching.
- The script sets `process.exitCode` rather than calling `process.exit`.
- The repo root is resolved as `../..` from the script's directory.
