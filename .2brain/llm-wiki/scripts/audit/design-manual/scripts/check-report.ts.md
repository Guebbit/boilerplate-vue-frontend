---
source: scripts/audit/design-manual/scripts/check-report.ts
source_sha256: b453d3b40675ae2e32a62d7881be2e81d599ba7bf3eb81eeb8abb9978a5768b9
context_sha256: 35293f525753d7bf74576d770e4cc2a6f88b4356da6a83b961a8e0c1bd408097
generated_at: 2026-12-14T09:27:24.976107+00:00
model: claude-code:claude-sonnet-5-5
---

# scripts/audit/design-manual/scripts/check-report.ts

## Purpose
Pure, deterministic citation checker for design-review findings reports. A design verdict can't be machine-verified, but its citations can: the tile must be in the manifest and on disk, and the `file:line` must point at a real line. This file parses the markdown findings tables and reports every citation that doesn't hold. `check.ts` is the CLI wrapper around it.

## Key elements
- `checkReport(markdown, sources)` — the sole function export. Scans the markdown line by line, finds findings tables, validates each row, and returns a `CheckResult`.
- `CitationSources` — injected lookups: `manifestTiles` (set of repo-relative tile paths), `fileExists(file)`, `lineCount(file)` (`undefined` if the file is missing). This keeps the module free of I/O.
- `CitationFailure` — `{ row, column, reason }`; `column` is one of `tile | source | item | severity | fix | table`.
- `CheckResult` — `{ checked, failures }`, with failures in row order.
- Internal helpers:
  - `cellsOf` splits a table line into trimmed cells, respecting escaped `\|`.
  - `columnsOf` / `isFindingsTable` map header cells to column positions. A findings table needs a `tile` and a `severity` column.
  - `sourceProblemOf` validates `file:line` or `file:from-to` citations.
  - `checkRow` validates a single row.

## Row rules (in `checkRow`)
- **tile**: must be in `manifestTiles` and pass `fileExists`.
- **source**: must match `path:N` or `path:N-M`. The file must exist and the line(s) must fall within `1..lineCount`.
- **item**: must be `D1`–`D17` or a reviewer-added `+ name — anchor`.
- **severity**: must be `S1`–`S3`.
- **fix**: must contain at least one letter or digit.

## Relationships
- `check.ts` is the CLI that builds the real `CitationSources` (manifest and disk) and calls `checkReport`.
- `tests/unit/scripts/audit/check-report.spec.ts` tests it with fixture-backed `CitationSources`.

## Notes
- Header matching is case-insensitive. The `source` column is the first header containing `file:line` or `source`. Backticks around cell values are stripped.
- A report with no tables passes with `checked: 0`. A report with tables but none shaped like a findings table yields a single `table` failure, so a mangled header can't silently pass.
- Non-findings tables are skipped. A non-table line resets the column state, so each table is parsed with its own header.
- The row label is the `id` cell, or `row <n>` (1-based within the table) if there is none.
- Separator rows (`---`, `:--:`) are skipped.
- Only the first failing check per column is reported for each row, but one row can fail several columns.
