---
source: scripts/ci/known-until.ts
source_sha256: 04892d84100e5f9f6507be1edf4e2a0d3483e6c14bebb1095101f0699316ddc3
context_sha256: e9e1021c5ed4039d7a116faad743ff518abcffc2b8eab039163057e284f4f613
generated_at: 2026-12-24T23:24:45.470696+00:00
model: claude-code:claude-sonnet-5-5
---

# scripts/ci/known-until.ts

## Purpose
A CI script (`npm run check:expiry`) that scans the repo for dates written down as "look at this again by". It warns 14 days before a date and fails once the date has passed. This means renewing an ignored finding or an exception has to be a deliberate commit. The header notes that the frontend carries a byte-identical copy of the file.

## Key elements
- `Expiry` — interface with `label` (`file: what`, enough to find the line) and `date` (`YYYY-MM-DD`, UTC).
- `expiriesIn(file, text)` — parses one file's text and returns its expiries in file order. It recognizes:
  - `# known-until: <date>` lines.
  - `Review by: <date>` lines. A trailing period is tolerated.
  - Markdown table rows that have a date in the last column, once a header row's last column is `Review by`. The label uses the first cell with backticks removed. The table state resets at any line that doesn't start with `|`.
- `judgeExpiries(entries, today)` — returns `{ failures, warnings }`:
  - A date that isn't `YYYY-MM-DD`, or can't be parsed, is a failure.
  - A date already past is a failure.
  - A date 0–14 days away is a warning (`WARN_DAYS = 14`).
- Entry-point block — runs only when `process.argv[1]` has the basename `known-until.ts`. It reads the files, judges them against today's UTC date, prints the results, and sets `process.exitCode` to 1 if there are any failures.

## Relationships
- `tests/unit/scripts/ci/known-until.spec.ts` imports `expiriesIn` and `judgeExpiries`. The entry-point guard lets it do so without reading the repo.
- `scripts/ci/licence-check.ts` is a neighbor in the dependency graph. This file doesn't import it or reference it in the code shown.

## Notes
- Input files are every `*.yaml` in `.github/grype/` (if the directory exists) and `docs/build/dependency-vetting.md`. The list is hard-coded in the entry-point block.
- The run fails if no dates are found at all (`no date found: the sweep reads nothing`). This guards against the parsing silently breaking.
- Only the two functions and the `Expiry` type are exported.
- Output is prefixed `[expiry]`. Warnings go to `console.warn`, failures to `console.error`, and the count of dates read to `console.info`.
- Date arithmetic uses UTC day differences. The day count is rounded.
- Because the file is duplicated byte-for-byte in the frontend, edits need to be mirrored there.
