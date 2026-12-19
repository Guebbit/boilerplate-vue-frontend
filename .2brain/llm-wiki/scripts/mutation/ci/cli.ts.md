---
source: scripts/mutation/ci/cli.ts
source_sha256: 8603883d7412c51d1af4d99b0729f6e47a2136b9b338182fa4bb940152e7e126
context_sha256: a21252acc35527ed3ed4ead329a9348dc727a18888b28578e7d39f970491f6e8
generated_at: 2026-12-19T06:05:31.129382+00:00
model: claude-code:claude-sonnet-5-5
---

# scripts/mutation/ci/cli.ts

## Purpose
The command-line entry point (`#!/usr/bin/env tsx`) for the GitHub mutation-testing runs. Every step in the mutation workflows calls one subcommand. The logic lives in the pure modules beside it (`waves.ts`, `merge.ts`). This file only handles argument parsing, file I/O, git calls and output formatting. It is CI-only and is not used by `npm run test:mutation`.

## Key elements
- **Subcommands**, as documented in the header:
  - `config`: `writeConfig` reads `stryker.config.json` and adds the slicing plugin `./scripts/mutation/ci/slice-ignorer.ts` plus the `ci-slice` ignorer. It writes the result to a generated CI config under `reports/` (`CI_CONFIG_PATH`).
  - `pull-previous`: `pullPrevious` downloads the previous sweep's report and HTML page through `pullArtifact`. It throws "No usable previous report" if that fails.
  - `select`: `select` writes `{ sha, mutable }` (a `Scope`) to `--out`. It lists all `mutableFiles()` sorted, at `git rev-parse HEAD`.
  - `wave`: `planWave` calls `firstWave` for wave 1, built from the scope's line counts. For later waves it calls `nextWave` with the previous plan and the outcomes directory. It writes the plan and emits `shards` (a JSON list of names) and `count`.
  - `shard`: `showShard` finds the named shard in a plan and emits its `mutate` and `slice` values from `strykerArguments`.
  - `outcome`: `recordOutcome` computes a status from the exit code and whether `MUTATION_REPORT_PATH` exists, using `outcomeOf`. It writes one JSON file per shard (`<name>.json`) and emits `status`.
  - `merge`: `merge` combines the finished shard reports and wave plans with the previous report. Under `--out` it writes the merged report, the HTML page, a `sha` file, a JSON list of incomplete files and a Markdown summary, and it emits `incomplete`.
- **Helpers**:
  - `option(name)`: reads a required `--name=value` flag through `flagValue` and throws if it is missing.
  - `readJson`: returns `unknown`, and callers cast the result.
  - `writeOut`: writes a file and creates its directory first.
  - `output`: prints a `key=value` line for `$GITHUB_OUTPUT`.
  - `scopeOf`: adds `lines` and `physicalLines` to each file.
  - `git`: runs git with `gitEnvironment()`.
  - `readOutcomes`: returns a map of shard name to status.
  - `readFinished`: pairs each `shard-<name>` directory's Stryker report with its plan entry.
- **Constants**: `CI_CONFIG_PATH` and `SLICE_PLUGIN`. `WEAKEST_SHOWN = 15` is the number of lowest-scoring files listed in the summary.
- The file ends with a `commands` table (subcommand name to handler). Its dispatch code is not visible here.

## Relationships
- `../baseline`: supplies `MUTATION_REPORT_PATH` and `scoresFromReport`.
- `../mutate-scope`: supplies `mutableFiles` and `lineCount`.
- `./waves`: supplies the planning functions `firstWave`, `nextWave`, `outcomeOf` and `strykerArguments`, and the `WavePlan` and `ShardOutcome` types.
- `./merge`: supplies `mergeReports`, `carryOver`, `overlayReport`, `renderHtml` and `formatSummary`, and the `ShardReport` and `StrykerReport` types.
- `../../cli`: provides `flagValue`.
- `../../fail-script`: provides `failScript`.
- `../../git-base`: provides `gitEnvironment`.
- `../../testing/pull-artifact`: provides `pullArtifact`.
- `merge.spec.ts` and `waves.spec.ts` test the pure modules this CLI wraps, not the CLI itself.
- `src/infrastructure/utils/logger.ts` and `tests/support/unit/contract-data.ts` are graph neighbors, but nothing visible in this file's content uses them.

## Notes
- Stdout is reserved for `key=value` lines that are redirected into `$GITHUB_OUTPUT`. All human-readable logs go to stderr with a `[mutation-ci]` prefix.
- `select` runs no Stryker and touches no GitHub, so it can also be used to preview what a run would measure.
- JSON files are cast without validation. The code assumes they were written by this pipeline or by Stryker's JSON reporter.
- `merge` overlays the freshly measured report on the previous one. If a previous report exists in the `--previous` directory, it passes through `carryOver` first, limited to files that are not incomplete. Files that could not be measured are listed in the incomplete-files JSON.
- `merge` renders the HTML page from the first existing template, taken from a shard's `index.html` or else the previous one. It skips the page if no template exists.
- `merge` throws if the plans directory holds no wave plans.
