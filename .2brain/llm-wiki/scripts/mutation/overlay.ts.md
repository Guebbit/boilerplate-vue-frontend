---
source: scripts/mutation/overlay.ts
source_sha256: 1798b7fae486c7e281569c0c840b65ec53bb4c85f8cf71df60e88e8ec847c4c8
context_sha256: 9ff7994698be984cff71da06be5f77a0baa769a7810fc1efb4028b356716d999
generated_at: 2026-12-14T09:45:34.105516+00:00
model: claude-code:claude-sonnet-5-5
---

# scripts/mutation/overlay.ts

## Purpose
Lays a partial Stryker run (`npm run test:mutation -- --mutate <file>`) over the whole mutation report already on disk, so `reports/mutation/` keeps one report covering every file. Because Stryker numbers tests and mutants per report, the two reports' ids would collide, so this file renumbers them. It also re-renders Stryker's HTML viewer with the merged report. The paired backend repo has a matching overlay beside its sweep merge.

## Key elements
- `StrykerReport` (exported interface): the subset of Stryker's `mutation-testing-report-schema` this code reads and writes (`files`, optional `testFiles`). Unknown fields pass through.
- `mergeTests` (internal): merges the tests of several reports into one list per test file. Tests are keyed by file + name + start line. It returns the merged `testFiles` and, for each report, an old-id → new-id map. The first report to name a test keeps its entry.
- `overlayReport(whole, partial)`: returns the whole report with every file the partial run measured replaced by its new result. All other files keep the whole report's entry. It does three things:
  - Calls `mergeTests([partial, whole])`, so the partial run's test entries win.
  - Renumbers all mutant ids sequentially from 0.
  - Remaps each mutant's `coveredBy` and `killedBy` through the matching report's id map. An id with no mapping is left as it was.
- `renderHtml(template, report)`: takes the `index.html` Stryker just wrote and replaces its `app.report = …` line with the given report as JSON. It throws an `Error` if no such line exists, which would mean a Stryker upgrade changed the layout.

## Relationships
- `scripts/mutation/run-tests.ts`: a neighbor in the graph. By the file's own docs, the partial-run workflow (`npm run test:mutation -- --mutate <file>`) is what these functions serve.
- `tests/unit/scripts/mutation/overlay.spec.ts`: the unit tests for this module.
- `tests/cross-cutting/module-map.spec.ts` and `src/modules/locales/tests/use-dictionary-aggregation.spec.ts`: related through the dependency graph. Nothing in this file shows how they interact with it.

## Notes
- The partial report is placed at index 0 and the whole report at index 1. The id-map index used in `remap` must match that order.
- `renderHtml` escapes `<` as `<"+"` in the JSON so the report cannot close the surrounding `<script>` tag. This is the same escape Stryker uses.
- `renderHtml` keeps the original indentation of the `app.report` line and relies on that line being found by `trimStart().startsWith('app.report = ')`.
