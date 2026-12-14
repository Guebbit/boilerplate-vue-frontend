---
source: scripts/mutation/overlay.ts
source_sha256: 1798b7fae486c7e281569c0c840b65ec53bb4c85f8cf71df60e88e8ec847c4c8
context_sha256: c067e56c082adef3ea866022c5a359e5fb8ff4647d19361c1c50c71b02e72af8
generated_at: 2026-12-14T07:57:40.770586+00:00
model: claude-code:claude-sonnet-5-5
---

# scripts/mutation/overlay.ts

## Purpose

Lays a partial Stryker mutation run (`npm run test:mutation -- --mutate <file>`) over the whole report already on disk, so `reports/mutation/` keeps one report covering every file. Because Stryker numbers test and mutant ids per report (so two reports collide), the overlay renumbers them. The module doc notes that the backend has an equivalent overlay in `<paired-backend>/scripts/mutation/ci/merge.ts`.

## Key elements

- **`StrykerReport`** (exported interface) — the subset of Stryker's `mutation-testing-report-schema` this reads and writes: `files` (each with `mutants`) and optional `testFiles` (each with `tests`). Other fields pass through untouched.
- **`overlayReport(whole, partial)`** — returns a new report in which every file measured by the partial run takes its new result and every other file keeps the whole report's entry. Mutant ids are renumbered sequentially from 0 across all files (kept files first, then partial files). `coveredBy` and `killedBy` are remapped to the merged test ids.
- **`renderHtml(template, report)`** — takes the `index.html` Stryker just wrote and swaps its `app.report = …` line for the given report, so the viewer is Stryker's own. It throws an `Error` if no such line exists (for example, after a Stryker upgrade changes the layout).
- **`mergeTests` (internal)** — merges the tests of several reports into one list per test file. A test's identity is `file|name|start line`. Each distinct test gets a new sequential id, and the function returns per-report old-id → new-id maps. The first report to name a test keeps its entry.
- **`ReportMutant` / `ReportTest`** (internal interfaces) — typed views of mutants and tests, with index signatures for pass-through fields.

## Relationships

- `scripts/mutation/run-tests.ts` is a neighbor in the dependency graph. The module doc describes the intended use as laying a partial `test:mutation` run over the report on disk, which is what `overlayReport` and `renderHtml` do.
- `tests/unit/scripts/mutation/overlay.spec.ts` is the unit spec for this module.

## Notes

- `mergeTests` is called with `[partial, whole]`, so the partial run's test entry wins when both reports know a test. The `index` values (0 = partial, 1 = whole) in `overlayReport` select the matching id map.
- Ids missing from a map are kept as-is (`?? id`). Ids not found in the test list therefore pass through unchanged and are not renumbered.
- `renderHtml` replaces `<` with `<"+"` in the JSON, the same escape Stryker uses, so a `<` inside a JSON string can't close the surrounding `<script>`. It preserves the line's leading indentation.
- Non-file top-level fields (thresholds, schema version and so on) come from `whole`. Only `files` and `testFiles` are replaced.
