---
source: tests/unit/scripts/mutation/overlay.spec.ts
source_sha256: d97f80b6e141f83111365f914061fd00a8400c0a2803ca68d24252264536493e
context_sha256: ac682c9b6dbc12f0ea39eeefc2db1e004b0bd0ffabf656ec900bfc0dffa97819
generated_at: 2026-12-14T12:40:21.088655+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/scripts/mutation/overlay.spec.ts

## Purpose
Unit tests for `scripts/mutation/overlay.ts`, which lays a partial Stryker mutation run over the whole report on disk. The tests use small hand-built Stryker reports shaped like real ones and cover both the merge logic (`overlayReport`) and the HTML rendering (`renderHtml`).

## Key elements
- `TEST_FILE`: the single test-file key in each fixture report's `testFiles`. It holds all of that fixture's tests.
- `mutant(id, status, coveredBy)`: builds a `ConditionalExpression` mutant with a fixed location.
- `reportOf(files, tests)`: builds a `StrykerReport` (schema `1.0`) from `[file, mutants]` pairs and `[id, name]` tests.
- `mutantsOf` / `testName`: helpers that read a file's mutants, or resolve a test id to its name, in a merged report.
- `describe('overlayReport')` has three tests:
  - Files the partial run measured come from the partial report. All other files come from the whole report.
  - When both reports numbered a test `0`, each mutant still points to its own test (`an old test` and `a new test`).
  - Mutant ids are unique after the merge, even though both reports started counting at `0`.
- `describe('renderHtml')` has two tests, both run against a template containing `app.report = {"old":true};`:
  - The new report replaces the old one. A literal `</script>` in the data is escaped as `"<"+"/script>"`, "the way Stryker escapes it".
  - It throws an error matching `/app\.report/` when the template has no such assignment, for example after a Stryker upgrade changed the page.

## Relationships
Imports `overlayReport`, `renderHtml` and the `StrykerReport` type from `scripts/mutation/overlay.ts`. That module is the only code under test.

## Notes
- The test-id and mutant-id tests exist because both reports number their ids from 0. A naive merge would collide on them.
- The `renderHtml` expectation checks the exact line, including its six-space indent, so it depends on the template's formatting.
