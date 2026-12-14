---
source: scripts/mutation/baseline.ts
generated_at: 2026-12-14T07:57:14.673684+00:00
model: claude-code:claude-sonnet-5-5
---

# scripts/mutation/baseline.ts

## Purpose

Implements a per-file mutation-score ratchet on top of Stryker. Stryker's `thresholds` are global only, so a strong file can hide a weak one in the pooled average. This module records each file's score in a committed baseline JSON file (path in `MUTATION_BASELINE_PATH`) and compares later runs against it. Scores that drop fail the check, scores that improve are locked in, and new files get an explicit entry (even `0`).

## Key elements

- `MUTATION_REPORT_PATH` (`reports/mutation/mutation.json`): the path where Stryker's JSON reporter writes its report. It is a generated artifact, not a source file.
- `MUTATION_BASELINE_PATH` (`mutation-baseline.json`): the path of the committed baseline, relative to the repo root.
- `SCORE_TOLERANCE` (`1`): a measurement error bar, not slack. Hanging mutants may be recorded as either a timeout or a survivor depending on machine load.
- `MutationBaseline`: `{ generatedAt, files }`, where `files` maps each file to its percentage score.
- `FileVerdict` / `FileComparison`: `'held' | 'improved' | 'regressed' | 'new' | 'removed'` and the per-file comparison record.
- `scoresFromReport(report)`: computes per-file scores from a Stryker report, rounded to two decimals.
  - `Killed` and `Timeout` count as killed.
  - `RuntimeError`, `CompileError` and `Ignored` are excluded from the denominator.
  - A file with no viable mutants scores 100.
- `readReport(root)`: reads and scores the Stryker report. It throws with a hint to run `npm run test:mutation` if the report is missing.
- `readBaseline(root)`: returns the baseline, or `undefined` if the file doesn't exist.
- `writeBaseline(baseline, root)`: writes 4-space-indented JSON with a trailing newline.
- `compareToBaseline(current, baseline?)`: returns a sorted list of verdicts over the union of baseline and current files.
  - A file regresses only if `now < before - SCORE_TOLERANCE`.
  - It counts as improved if `now > before`.
  - Otherwise it is held.
  - `removed` is reported, not ignored.
- `missingFromReport(current, baseline?)`: lists baseline files that are absent from the report. This detects partial runs.
- `nextBaseline(current, baseline?)`: builds the baseline to commit, taking `max(old, new)` per file so scores only move up. It stamps `generatedAt`.
- `formatUnrecorded(comparisons)`: message for `new` files with no baseline entry. It returns an empty string if there are none and points to `npm run test:mutation:baseline`.
- `formatRegressions(comparisons)`: message listing regressed files with baseline and current scores, pointing to the generated HTML report under `reports/mutation/`. Its body is cut off in the source shown, so its full output isn't covered here.

## Relationships

- `check-baseline.ts`, `pull-report.ts` and `run-tests.ts` sit alongside this file in `scripts/mutation/`. They are its graph neighbors, and presumably the callers of these helpers (reading reports, comparing, updating and formatting).
- `tests/unit/scripts/mutation/baseline.spec.ts` is the unit spec for this module.
- `src/ui/organisms/FormCard.vue` is a graph neighbor, but nothing in the visible content of this file interacts with it. It is likely a file whose score is tracked, not a code dependency.

## Notes

- Nothing here lowers a baseline automatically. Lowering one is a human decision made in a commit.
- Run `--update` in the same commit as any change to the `mutate` scope. Changing the scope changes the mutant population, so old and new scores aren't comparable.
- A partial Stryker run (for example `--mutate` on one file) must not be recorded. `missingFromReport` exists to refuse that, because `nextBaseline` builds from the report's keys and would otherwise drop the other files.
- A `regressed` file keeps its old, higher baseline after `--update`, so it keeps failing until it is genuinely fixed.
- The backend repo has its own copy of this file. It has the same shape plus a `MUTATION_PROFILES` scope. Nothing compares the two, so `diff` them by hand when changing this one.
