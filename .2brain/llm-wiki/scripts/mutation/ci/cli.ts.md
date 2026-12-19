---
source: scripts/mutation/ci/cli.ts
generated_at: 2026-12-19T04:26:59.845058+00:00
model: claude-code:claude-sonnet-5-5
---

# scripts/mutation/ci/cli.ts

## Purpose
The command-line entry point (`#!/usr/bin/env tsx`) for the GitHub mutation-testing runs. Every step in the mutation workflows calls one subcommand. The logic lives in the pure modules beside this file (`waves.ts`, `merge.ts`), and this file handles the I/O between them. It is CI only: `npm run test:mutation` does not use it. `key=value` lines on stdout are meant for `>> "$GITHUB_OUTPUT"`, and human-readable logs go to stderr.

## Key elements
Subcommands, as documented in the header:
- `config` (`writeConfig`): reads `stryker.config.json` and writes the CI config to `CI_CONFIG_PATH`, which is `reports/stryker.ci.json`. The output is the same config plus the `./scripts/mutation/ci/slice-ignorer.ts` plugin in `appendPlugins` and `ci-slice` in `ignorers`.
- `pull-previous` (`pullPrevious`): downloads the previous sweep's report (`mutation.json`) and page (`index.html`) from the artifact named by `--artifact` into `--out`. It throws "No usable previous report" if the download fails.
- `select`: writes a `Scope` (`{ sha, mutable }`) to `--out`. `mutable` is the sorted list from `mutableFiles()` and `sha` is `git rev-parse HEAD`. It emits `sha`.
- `wave` (`planWave`): wave 1 calls `firstWave` on the scope. Later waves call `nextWave` with the previous plan and the outcomes directory. It writes the plan and emits `shards` (a JSON array of names) and `count`.
- `shard` (`showShard`): looks up a shard in a plan and emits `mutate` and `slice` from `strykerArguments`. It throws if the shard is not in the plan.
- `outcome` (`recordOutcome`): turns the exit code and whether the mutation report exists into a status via `outcomeOf`. It writes `<name>.json` and emits `status`.
- `merge`: combines the finished shard reports with the previous report and writes these outputs to `--out`:
  - the merged report (`mutation.json`)
  - the page (`index.html`)
  - a `sha` file
  - the list of files not measured (`incomplete.json`)
  - the run summary (`summary.md`)

  It emits `incomplete`.
- Helpers:
  - `option(name)` is a required `--name=value` flag that throws if it is missing.
  - `readJson` and `writeOut` are file helpers. `writeOut` creates the directory first.
  - `output` prints a `key=value` line.
  - `git` runs git with `gitEnvironment()`.
  - `scopeOf` adds `lines` and `physicalLines` for each file.
  - `readOutcomes` reads outcome files into a `Map` by shard name.
  - `readFinished` pairs each `shard-<name>/mutation.json` with its plan entry.
- Constants: `CI_CONFIG_PATH`, `SLICE_PLUGIN`, and `WEAKEST_SHOWN` (15 lowest-scoring files in the summary).
- A `commands` table maps subcommand names to handlers. The file content shown ends partway through this table, so the dispatch code is not documented here.

## Relationships
- `../baseline`: provides `MUTATION_REPORT_PATH` (used by `outcome`) and `scoresFromReport` (used by `merge`).
- `../mutate-scope`: provides `mutableFiles` and `lineCount`.
- `./waves`: provides `firstWave`, `nextWave`, `outcomeOf`, `strykerArguments`, and the `WavePlan` and `ShardOutcome` types.
- `./merge`: provides `mergeReports`, `carryOver`, `overlayReport`, `renderHtml`, `formatSummary`, and the `ShardReport` and `StrykerReport` types.
- `scripts/cli.ts`: provides `flagValue`, which `option` wraps.
- `scripts/fail-script.ts`: `failScript` is imported, presumably as the top-level error handler.
- `scripts/git-base.ts`: provides `gitEnvironment`, a clean environment for git calls.
- `scripts/testing/pull-artifact.ts`: provides `pullArtifact`, which `pull-previous` uses.
- `waves.spec.ts` and `merge.spec.ts` test the pure modules this file wires together, not the CLI itself.

## Notes
- The JSON files it reads are cast, not validated. They come from this pipeline or from Stryker's JSON reporter, so their shape is trusted.
- In `merge`, the previous report is carried over (`carryOver`) only for files that are in the current scope and not marked incomplete. It is then overlaid with the freshly measured report.
- The HTML page is rendered from the first available `index.html` template, taken from a shard report directory or the previous directory. If no template exists, no `index.html` is written.
- `merge` throws if the plans directory holds no wave plans.
- The generated CI config is derived each job and never committed, so CI measures with the same config as a local run.
