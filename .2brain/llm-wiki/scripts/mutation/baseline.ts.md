---
source: scripts/mutation/baseline.ts
source_sha256: 8317932d6cd2e169d1760002bef0230a6c17eb33cf7f7f94a735d3c6b6774c60
context_sha256: ce613c9f6b0dcd4dc97c7c3c28ad899c27654d5a12f2a324492cb6ae78b69375
generated_at: 2026-12-24T04:15:44.727256+00:00
model: claude-code:claude-sonnet-5-5
---

# scripts/mutation/baseline.ts

## Purpose
Implements a per-file mutation-score ratchet on top of Stryker. Stryker's `thresholds` are global only, so one `break` value lets strong files hide weak ones. This module reads Stryker's JSON report, computes a score per file, and compares each score with the committed baseline JSON file. A drop fails the check, an improvement can be locked in, and a new file gets an explicit entry, including `0`.

## Key elements
- `MUTATION_REPORT_PATH` and `MUTATION_BASELINE_PATH` are the two file locations. The report path is the location the Stryker `jsonReporter` writes to. The baseline path is the committed baseline, relative to the repo root.
- `SCORE_TOLERANCE` (`1`) is a measurement error bar, not slack. Some mutants hang, and Stryker records them as a timeout (killed) or a survivor depending on machine load.
- Types:
  - `MutationBaseline` is `{ generatedAt, files }`, where `files` maps each file to its score.
  - `FileVerdict` is one of `held`, `improved`, `regressed`, `new` or `removed`.
  - `FileComparison` holds one file's baseline, current score and verdict.
- `scoresFromReport(report)` returns a per-file percentage with two decimals.
  - `Killed` and `Timeout` count as killed.
  - `RuntimeError`, `CompileError` and `Ignored` are left out of the denominator.
  - A file with no viable mutants scores 100.
- `readReport(root)` reads the report and throws if it is missing, with a hint to run `npm run test:mutation`.
- `readBaseline(root)` returns the baseline, or `undefined` if there is none.
- `writeBaseline(baseline, root)` writes JSON with 4-space indentation and a trailing newline.
- `compareToBaseline(current, baseline?)` returns a sorted `FileComparison[]` over the union of baseline and current files. A file counts as `regressed` only if `now < before - SCORE_TOLERANCE`. A file counts as `improved` if `now > before`.
- `missingFromReport(current, baseline?)` lists baseline files absent from the report. It guards against recording a partial run.
- `nextBaseline(current, baseline?)` builds the baseline to commit. Each file gets `max(previous, current)`, so scores only move up. It stamps `generatedAt`.
- `formatUnrecorded(comparisons)` returns a message listing `new` files that have no baseline entry. It returns an empty string if there are none.
- `formatRegressions(comparisons)` returns a message listing regressed files with their baseline and current scores. It returns an empty string if none regressed. The visible portion of the file ends partway through this function.

## Relationships
The neighbor files `check-baseline.ts`, `pull-report.ts`, `run-diff.ts` and `run-tests.ts` sit next to this module in the dependency graph. This file's own code only names the npm scripts `npm run test:mutation` and `npm run test:mutation:baseline`. The exact import edges are not visible here, so check those files before relying on them.

`tests/unit/scripts/mutation/baseline.spec.ts` is the unit test for this module, and `tests/unit/scripts/mutation/ci/waves.spec.ts` is also linked in the graph. The comments mention a backend copy of this file, but nothing here ties it to `src/ui/organisms/FormCard.vue`.

## Notes
- Nothing here lowers a baseline automatically. A regression keeps the old, higher value in `nextBaseline`, so the file stays failing until it is fixed. Lowering a baseline is a manual decision made in a commit with a stated reason.
- Re-baselining with `--update` is meant to happen in the same commit that changes `mutate`, because changing `mutate` changes the population being measured. A baseline rewrite at any other time should be questioned in review.
- A `removed` file is reported but is not an error. A file leaving the `mutate` scope silently is how a weak file gets "fixed", so it is kept visible.
- A `new` file is not a pass. A plain check should flag it, and only `--update` records it.
- Partial runs, such as `stryker run --mutate <one file>`, are fine to run but must not be recorded. Recording one would drop every other file from the baseline.
- The backend has its own copy of this logic, plus an extra `MUTATION_PROFILES` scope. Nothing compares the two, so `diff` them by hand when you change this file.
