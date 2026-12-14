---
source: scripts/audit/design-manual/scripts/check-report.ts
source_sha256: b453d3b40675ae2e32a62d7881be2e81d599ba7bf3eb81eeb8abb9978a5768b9
context_sha256: 35293f525753d7bf74576d770e4cc2a6f88b4356da6a83b961a8e0c1bd408097
generated_at: 2026-12-14T07:39:34.244660+00:00
model: claude-code:claude-sonnet-5-5
---

# scripts/audit/design-manual/scripts/check-report.ts

## Purpose
Pure, deterministic citation checker for the design review's findings report. A design verdict can't be machine-verified, but its citations can: the tile must be in the manifest and on disk, and a cited `file:line` must exist. The file takes a Markdown report and a lookup abstraction, and returns the failures. `check.ts` is the CLI wrapper around it.

## Key elements
- `checkReport(markdown, sources)` — the sole function export. Scans the Markdown line by line, finds findings tables, checks each data row, and returns a `CheckResult`.
- `CitationSources` — injected lookups: `manifestTiles` (set of repo-relative tile paths), `fileExists(file)`, and `lineCount(file)` (returns `undefined` if the file is missing).
- `CitationFailure` — `{ row, column, reason }`. `column` is one of `tile | source | item | severity | fix | table`.
- `CheckResult` — `{ checked, failures }`. `checked` is the number of finding rows examined. Failures are in row order.
- `columnsOf` / `isFindingsTable` — map header cells to column indexes. A table counts as a findings table only if it has both `tile` and `severity` columns. The `source` column matches a header containing `file:line` or `source`.
- `checkRow` — validates one row:
  - **tile**: must be in the manifest and exist on disk.
  - **source**: `file:N` or `file:N-M` (via `sourceProblemOf`), with the file existing and the lines within `1..lineCount`.
  - **item**: `D1`–`D17`, or a reviewer-added `+ name — anchor`.
  - **severity**: `S1`–`S3`.
  - **fix**: must contain at least one letter or digit.
- `cellsOf` / `unquote` — split table lines on unescaped `|` (`\|` is unescaped back to `|`) and strip backticks from cell values.

## Relationships
- `check.ts` is the CLI that calls `checkReport`. It supplies `CitationSources` backed by the manifest and the disk.
- `tests/unit/scripts/audit/check-report.spec.ts` tests this module with fixture-backed `CitationSources`. The module's purity makes that possible.

## Notes
- A report with no tables at all passes with `checked: 0`. A report with tables but none of them findings-shaped fails with a `table` failure, so a mangled header can't silently pass.
- The row label in a failure is the `id` cell, falling back to `row <n>`. `n` restarts at 1 for each table.
- Separator rows (`---`, `:--:`) are skipped. A non-table line resets the current table state.
- Only `tile` and `severity` headers are needed to make a table count as a findings table. Other columns, if absent, read as empty and fail their checks, e.g. a missing `item` column gives `(empty)`.
- The `source` range check only tests `from >= 1` and `to <= lines`. It does not check that `from <= to`.
