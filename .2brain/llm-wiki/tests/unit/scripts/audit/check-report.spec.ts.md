---
source: tests/unit/scripts/audit/check-report.spec.ts
source_sha256: 46eaf196048f70070132d781b8513bacfde3c430645028eb7a903953515c6b85
context_sha256: 23b88d9f9b6bf4c370344add102474d88618b1fbc733169e08e92057f531a75f
generated_at: 2026-12-14T09:14:02.806865+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/scripts/audit/check-report.spec.ts

## Purpose
Vitest unit tests for `checkReport`, the audit script that validates a design-review findings table in a Markdown report. The suite asserts that invented or malformed citations (tiles, source locations, checklist items, severities, fixes) are reported as failures rather than trusted.

## Key elements
- `sources: CitationSources` — shared fake environment:
  - `manifestTiles` lists two tile paths: one valid tile and one tile that is listed but missing on disk.
  - `fileExists` returns false only for that missing tile.
  - `lineCount` returns 120 for one fixture source path and `undefined` for any other file.
- `HEADER` — the findings table header: id, item, screen, tile, source file:line, severity, verdict, finding, fix.
- `table(over)` — builds a one-row findings table in which every cell is valid unless overridden (`tile`, `source`, `item`, `severity`, `fix`).
- Test cases cover:
  - A valid row returns `{ checked: 1, failures: [] }`.
  - Tile failures: a tile missing from the manifest, and a tile in the manifest but not on disk.
  - Source failures:
    - A line past the end of the file; the reason mentions "120 lines".
    - A nonexistent file.
    - A line range inside the file passes, and one running past the end fails.
    - A citation that is not `file:line`.
  - Item failures: `D18` is rejected and `D17` is accepted. A reviewer-added item such as `+ Skeleton shape — NN/g heuristic 1` is accepted, but `+ Skeleton shape` without an anchor fails.
  - A severity outside S1–S3 and an empty fix (` — `) each produce a failure, in that order.
  - Backtick-wrapped paths are read correctly.
  - Prose and non-findings tables are ignored.
  - A report whose only table lacks tile and severity columns yields a single `row: 'table', column: 'table'` failure.
  - A report with no findings returns `checked: 0` and no failures.
  - Every row is checked: with two rows, `checked` is 2 and the second row's bad tile is reported as `F2`.

## Relationships
Imports `checkReport` and the `CitationSources` type from `scripts/audit/design-manual/scripts/check-report.ts`, the only module under test. Filesystem and manifest access is injected through `CitationSources`, so the tests use no real files.

## Notes
- Failures are objects of the form `{ row, column, reason }`. Tests match exact reason strings for the tile, nonexistent-file and no-table cases, and use `toContain`/`toMatchObject` for the line-count case.
- The result shape is `{ checked, failures }`. The `checked` count covers only recognized findings rows.
- The tile and source paths in the fixtures are invented strings, not files in this repository.
