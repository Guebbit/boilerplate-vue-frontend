---
source: scripts/mutation/run-diff.ts
source_sha256: 14d2819cc3335d27e2151b8d0b0229779c2f4af7d885816d541c575c58eba100
context_sha256: be8bec386c55c037479c43ce717363b4c8112e58bc58d60c2c1310fe30c83b44
generated_at: 2026-12-19T04:28:15.395987+00:00
model: claude-code:claude-sonnet-5-5
---

# scripts/mutation/run-diff.ts

## Purpose
Runs mutation testing (Stryker) scoped to the files a branch changed, backing `npm run test:mutation:diff` and the `mutation-diff` pull-request job. It mutates whole changed files, then grades the result with the per-file baseline ratchet in `--diff` mode. It never records a baseline, so a partial report can't erase it. It is a port of the backend's equivalent script and doesn't need that script's `stryker-run`, `git-base` or `modules-on-disk` helpers.

## Key elements
- `DiffBoundaries` (interface): the injectable side-effecting parts of a run.
  - `changedSince(base)` returns the added, copied, modified or renamed files.
  - `mutate(files)` runs Stryker and resolves to whether a new report was written.
  - `grade()` returns the ratchet's exit code.
- `runDiff(base, boundaries)`: the pure orchestration.
  - It filters the changed files to the mutate scope with `changedMutable(..., mutableFiles())`.
  - With no matches, it logs and returns 0.
  - Otherwise it lists the files and calls `mutate`.
  - If a report was written, it returns `grade()`. If not, it logs an error and returns 1.
- Entry-point block: runs only when the file is the script being executed. It wires the real boundaries and sets `process.exitCode`. Errors go to `failScript`.
  - `changedSince`: `git diff --name-only --diff-filter=ACMR <base>...HEAD`.
  - `mutate`: spawns `npx tsx scripts/mutation/run-tests.ts --mutate <comma-joined files> --force`. It reports a report as written if the report file's mtime changed from before to after the run.
  - `grade`: runs `scripts/mutation/check-baseline.ts --diff` and returns its status, or 2 if the status is null (killed by a signal).

## Relationships
- `scripts/cli.ts`: `flagValue('base')` reads `--base`. The default is `origin/main`.
- `scripts/fail-script.ts`: `failScript` handles rejected promises from the run.
- `scripts/mutation/baseline.ts`: `MUTATION_REPORT_PATH` locates the report file whose mtime is checked.
- `scripts/mutation/mutate-scope.ts`: `changedMutable` and `mutableFiles` decide which changed files are in scope.
- `tests/unit/scripts/mutation/run-diff.spec.ts`: tests `runDiff` by injecting fake boundaries.

## Notes
- Stryker's own exit code is deliberately ignored. It reflects `thresholds.break` applied to the diff's average, which isn't the intended judge. The ratchet's verdict is what counts.
- A run that writes no report (OOM abort or crash) is a failure.
- A file the baseline hasn't seen passes. The next full sweep records it.
- An unresolvable base ref makes `git diff` throw, so the script fails. This is intentional, since CI checks out the full history.
- The `A...HEAD` form lets git compute the merge base.
- The Stryker run is delegated to a separate `run-tests.ts` script, which supplies the concurrency, heap cap and OOM guard. The grading step is delegated to a separate `check-baseline.ts` script.
- Usage: `npm run test:mutation:diff -- --base=HEAD~3`.
