---
source: tests/unit/scripts/audit/check-report.spec.ts
source_sha256: 46eaf196048f70070132d781b8513bacfde3c430645028eb7a903953515c6b85
context_sha256: 23b88d9f9b6bf4c370344add102474d88618b1fbc733169e08e92057f531a75f
generated_at: 2026-12-14T12:29:38.047926+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/scripts/audit/check-report.spec.ts

## Purpose
Vitest unit tests for `checkReport`, the validator that audits a design-manual findings report. Its guiding idea, from the header comment, is that an invented citation is caught rather than trusted. The tests check that tiles, source citations, checklist items, severities and fixes in a Markdown findings table are validated against known sources.

## Key elements
- **`sources`**: a stub `CitationSources` with fixture paths that are not real repository files.
  - `manifestTiles` lists two tiles: a valid one and a second one that the manifest lists but that is treated as missing on disk.
  - `fileExists` returns false only for that second, "gone" tile.
  - `lineCount` returns 120 for one fixture source file and `undefined` for any other file.
- **`HEADER`**: the 9-column Markdown table header (`id | item | screen | tile | source file:line | severity | verdict | finding | fix`).
- **`table(over)`**: builds a one-row findings table. Every cell is valid by default, and `over` can replace `tile`, `source`, `item`, `severity` or `fix`.
- **`describe('checkReport')` cases**:
  - A valid row returns `{ checked: 1, failures: [] }`.
  - A tile missing from the manifest fails with "is not in the manifest".
  - A tile that is in the manifest but missing on disk fails with "is in the manifest but not on disk".
  - A source line past EOF fails, and the reason mentions "120 lines".
  - A nonexistent source file fails with "does not exist".
  - A line range inside the file passes, and one running past EOF fails.
  - A citation that is not `file:line` fails on the `source` column.
  - Checklist items: `D18` fails and `D17` passes. A reviewer-added item such as `+ Skeleton shape — NN/g heuristic 1` passes only if it names an anchor; `+ Skeleton shape` fails on `item`.
  - Severity `S4` and an empty fix (` — `) fail, giving columns `['severity', 'fix']`.
  - Paths wrapped in backticks are read correctly.
  - Prose and non-findings tables are ignored.
  - A report whose only table lacks tile and severity columns yields a single `{ row: 'table', column: 'table', reason: 'no findings table with tile and severity columns' }` failure.
  - A report with no findings returns `{ checked: 0, failures: [] }`.
  - Every row is checked, not just the first.

## Relationships
Imports `checkReport` and the `CitationSources` type from `scripts/audit/design-manual/scripts/check-report.ts`, which is the only module under test. The spec injects the `CitationSources` stub instead of touching the real filesystem or manifest.

## Notes
- Failures are objects of the form `{ row, column, reason }`. The `column` values seen are `tile`, `source`, `item`, `severity`, `fix` and `table`.
- A reported failure with `row: 'table'` means no usable findings table was found. An empty report is not a failure; it passes with `checked: 0`.
- The tests show that checklist items run from `D1` through `D17`.
- The tests show that severities are limited to `S1`–`S3`.
