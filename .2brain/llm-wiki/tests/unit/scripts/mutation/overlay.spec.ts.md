---
source: tests/unit/scripts/mutation/overlay.spec.ts
generated_at: 2026-12-15T05:39:56.291873+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/scripts/mutation/overlay.spec.ts

## Purpose
Unit tests for `scripts/mutation/overlay.ts`, which lays a partial Stryker mutation run over the whole report on disk. The tests use small, hand-built Stryker reports that have the shape of real ones.

## Key elements
- `TEST_FILE`: the single test-file key (a fixture path string, `tests/a.spec.ts`) that holds every fixture's tests. It is only a key inside the fixture reports and does not refer to a real file.
- `mutant(id, status, coveredBy)`: builds a `ConditionalExpression` mutant with a fixed location.
- `reportOf(files, tests)`: builds a `StrykerReport` (schema `1.0`) from `[file, mutants]` pairs and `[id, name]` tests.
- `mutantsOf(merged, file)`: returns a file's mutants from a merged report.
- `testName(merged, id)`: looks up a test's name by id in `TEST_FILE` of a merged report.
- `describe('overlayReport')` has three tests:
  - Files the partial run measured come from the partial report. Every other file comes from the whole report.
  - A mutant still points at its own test when both reports numbered a test `0`. The merged `coveredBy` resolves to "an old test" or "a new test", whichever report the mutant came from.
  - Every mutant gets a unique id, though both reports started counting at `0`.
- `describe('renderHtml')` has two tests:
  - It swaps the report into the `app.report = ...` line of Stryker's page. The JSON is escaped so `</script>` becomes `<"+"/script>`, and the old report is gone.
  - It throws an error matching `/app\.report/` when the template has no such line. This is how a Stryker upgrade that changed the page gets noticed.

## Relationships
Imports `overlayReport`, `renderHtml` and the `StrykerReport` type from `scripts/mutation/overlay.ts`. That module is the only code under test.

## Notes
- The tests show that `overlayReport` remaps test ids and mutant ids. Each report numbers them from 0, so the merge must keep them from colliding.
- The `renderHtml` template is a minimal three-line `<script>` snippet. It matches Stryker's real page only on the `app.report = ...;` line, which it indents with six spaces.
