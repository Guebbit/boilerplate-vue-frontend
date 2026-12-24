---
source: scripts/mutation/ci/cli.ts
source_sha256: 8603883d7412c51d1af4d99b0729f6e47a2136b9b338182fa4bb940152e7e126
context_sha256: a21252acc35527ed3ed4ead329a9348dc727a18888b28578e7d39f970491f6e8
generated_at: 2026-12-24T04:16:03.623635+00:00
model: claude-code:claude-sonnet-5-5
---

# scripts/mutation/ci/cli.ts

## Purpose
The command-line entry point (`#!/usr/bin/env tsx`) for the GitHub mutation-testing runs. Each step in `mutation.yml` and `mutation-wave.yml` calls one subcommand. The logic lives in the pure modules beside it, and this file handles file I/O, git, argument parsing and output. It is CI-only and is not used by `npm run test:mutation`.

## Key elements
- **Subcommands** (per the header doc): `config`, `pull-previous`, `select`, `wave`, `shard`, `outcome`, `merge`.
- `option(name)` reads a required `--name=value` flag through `flagValue` and throws if it is missing.
- `readJson` / `writeOut` / `output` are the helpers:
  - `readJson` parses a JSON file and returns `unknown`. Callers cast the result because the files come from this pipeline or from Stryker.
  - `writeOut` creates the parent directory, then writes the file.
  - `output` prints a `key=value` line to stdout for `$GITHUB_OUTPUT`.
- `writeConfig` reads `stryker.config.json` and adds the slicing plugin (`./scripts/mutation/ci/slice-ignorer.ts`) and the `ci-slice` ignorer. It writes the result to a derived config under `reports/` (`CI_CONFIG_PATH`).
- `Scope` / `scopeOf` define `{ sha, mutable }` as the `select` output. `scopeOf` turns it into per-file `lines` and `physicalLines` for the planner.
- `git(...)` runs git with `gitEnvironment()` and returns the non-empty output lines.
- `pullPrevious` downloads the previous run's report and HTML page from a named artifact via `pullArtifact`. If that fails, it throws "No usable previous report".
- `select` writes the sorted `mutableFiles()` and `HEAD` sha to `--out`, and outputs `sha`.
- `readOutcomes` reads `*.json` outcome files into a `Map` of shard name to status.
- `planWave` plans wave 1 with `firstWave` from `--scope`, and later waves with `nextWave` from `--previous` and `--outcomes`. It writes the plan and outputs `shards` (a JSON list of names) and `count`.
- `showShard` finds a shard in the plan and outputs its `mutate` and `slice` values from `strykerArguments`. It throws if the shard is not in the plan.
- `recordOutcome` computes the status with `outcomeOf(exit code, whether the report exists)`. It writes a per-shard outcome file and outputs `status`.
- `readFinished` pairs each shard's Stryker report with its plan entry, in sorted order.
- `merge`:
  - It loads the wave plans, sorted by wave, and the finished shard reports. It merges them against the last plan's scope.
  - If a previous report exists, it lays the new result over it using carry-over and overlay logic.
  - It writes the merged report, an HTML page (using the first available template), a `sha` file, an incomplete-files list and a markdown summary listing the 15 weakest files. It outputs `incomplete`.
- `commands` maps subcommand names to handlers.

## Relationships
- `scripts/mutation/ci/merge.ts`: supplies the merge helpers (`mergeReports`, `carryOver`, `overlayReport`, `renderHtml`, `formatSummary`) and the `ShardReport` / `StrykerReport` types.
- `scripts/mutation/ci/waves.ts`: supplies `firstWave`, `nextWave`, `outcomeOf`, `strykerArguments` and the `ShardOutcome` / `WavePlan` types.
- `scripts/mutation/baseline.ts`: supplies `MUTATION_REPORT_PATH` and `scoresFromReport`.
- `scripts/mutation/mutate-scope.ts`: supplies `mutableFiles` and `lineCount`.
- `scripts/cli.ts`: supplies `flagValue`.
- `scripts/fail-script.ts`: supplies `failScript`.
- `scripts/git-base.ts`: supplies `gitEnvironment`.
- `scripts/testing/pull-artifact.ts`: supplies `pullArtifact`, which `pull-previous` uses.

## Notes
- Stdout is reserved for `key=value` lines that go to `$GITHUB_OUTPUT`. Human-readable logs go to stderr with a `[mutation-ci]` prefix.
- `select` runs no Stryker and touches no GitHub, so it can also be used to list what a run would measure.
- The CI config is derived fresh in each job and never committed, so CI measures with the same settings as a local run plus slicing.
- The first sweep of a branch has no previous artifact, so `pull-previous` throws and the run starts from scratch.
