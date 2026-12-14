---
source: tests/unit/scripts/mutation/overlay.spec.ts
generated_at: 2026-12-14T09:24:12.189722+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/scripts/mutation/overlay.spec.ts

## Purpose
Vitest unit tests for `scripts/mutation/overlay.ts`, which lays a partial Stryker mutation run over the whole report on disk. The tests use small hand-built Stryker reports shaped like real ones, and check how reports are merged and how the merged report is written into Stryker's HTML page.

## Key elements
- `TEST_FILE` — the single test-file key that every fixture's tests live under (the literal string `'tests/a.spec.ts'`, a fixture label rather than a real file in the repo).
- `mutant(id, status, coveredBy)` — builds a minimal mutant (`ConditionalExpression`, fixed location) with the given status and covering test ids.
- `reportOf(files, tests)` — builds a `StrykerReport` (`schemaVersion: '1.0'`) from `[file, mutants]` pairs and `[id, name]` tests.
- `mutantsOf(merged, file)` and `testName(merged, id)` — helpers that read a file's mutants and look up a test's name by id in the merged report.
- `describe('overlayReport')` covers three behaviors:
  - Files the partial run measured come from the partial report, and all other files come from the whole report.
  - A mutant keeps pointing at its own test when both reports numbered a test `0`.
  - Every mutant in the merged report gets a unique id, though both reports started counting at `0`.
- `describe('renderHtml')` covers two behaviors:
  - The report replaces the `app.report = {...};` line in the template, and `</script>` in the data is escaped as `<"+"/script>` ("the way Stryker escapes it").
  - A template with no `app.report` makes it throw an error matching `/app\.report/`. The test's stated reason is that a Stryker upgrade may have changed the page.

## Relationships
- Imports `overlayReport`, `renderHtml` and the `StrykerReport` type from `scripts/mutation/overlay.ts`, the only module under test.

## Notes
- The id-collision tests suggest `overlayReport` renumbers mutant and test ids when it merges the reports. The spec only checks the outcomes: ids stay unique, and each mutant still resolves to the right test name.
- The `renderHtml` assertion checks an exact string, including the six-space indent before `app.report`.
