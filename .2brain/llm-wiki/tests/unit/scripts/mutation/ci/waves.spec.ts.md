---
source: tests/unit/scripts/mutation/ci/waves.spec.ts
source_sha256: b9218395cc3abaf35d40bdfefd6430edefdd9780b97ca99e2036cf9072f1bf92
context_sha256: d3d7c133cb982c9df6b8cd22ebc8b3fa34bf3de0f899461dea852b7927f78950
generated_at: 2026-12-25T00:01:00.292042+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/scripts/mutation/ci/waves.spec.ts

## Purpose
Unit tests for `scripts/mutation/ci/waves.ts`, the planner behind the GitHub mutation-testing sweep. The core invariant under test is that no line of the scope is ever dropped. Each test either checks that coverage survives a planning step, or checks the rule that decides what a failed shard becomes.

## Key elements
- **Test helpers**
  - `file(name, lines)` builds a `ScopeFile` whose `physicalLines` is `lines` × 1.2, rounded.
  - `coverage(units)` returns the sorted set of covered lines per file, using `spanOf`. It is the "nothing was dropped" check.
  - `allLines(n)` returns 1..n.
  - `everyShard(plan)` joins a plan's `shards` and `backlog`.
  - `outcomes(entries)` builds a `Map` of shard name to `ShardOutcome`.
  - `planOf(shards)` builds a one-wave plan with an empty backlog. It is local to the `nextWave` tests.
- **`unitsOf`**
  - A file that fits `SHARD_LINES` stays whole.
  - A larger file is cut into contiguous slices that cover every physical line exactly once.
- **`splitUnit`**
  - Cuts a unit into `SPLIT_FACTOR` slices over the same lines.
  - Refuses a unit too small to split (the test expects `toBeUndefined`).
- **`packUnits`**
  - A slice always gets a shard to itself, because `MUTATION_SLICE` covers the whole run.
  - Shards of whole files never exceed `SHARD_LINES`, and every file is still packed.
- **`firstWave`**
  - Covers every line of the scope.
  - Shard names are unique, and the first is `w1-000`.
  - A wave is capped at `MAX_SHARDS_PER_WAVE` shards and the remainder goes to `backlog`.
- **`nextWave`**
  - A `reported` shard is dropped.
  - A timed-out multi-file shard is split into one shard per file.
  - A timed-out single file is sliced into `SPLIT_FACTOR` shards covering the same lines.
  - An `error` shard is retried unchanged under a new name (`w2-000`) with `errors` incremented. After `MAX_ERROR_RETRIES` it moves to `abandoned`.
  - A shard with no recorded outcome is treated as crashed.
  - A timed-out slice too small to split is retried as a crash, so it does not loop forever.
  - Retries run before the backlog, and backlog shards are renamed for the new wave.
- **`outcomeOf(exitCode, hasReport)`**
  - A report on disk means `reported`, whatever the exit code.
  - Without a report, exit codes 124 and 137 mean `timeout`.
  - Any other exit code without a report means `error`.
- **`strykerArguments`**
  - Returns `{ mutate, slice }`.
  - `mutate` is a comma-joined list of files.
  - `slice` is `''` for whole files, or `from-to` (e.g. `40-90`) for a slice.

## Relationships
The spec imports only the planner module under test, which supplies the functions, constants and types (`CiShard`, `ScopeFile`, `ShardOutcome`, `Unit`). It imports none of the listed graph neighbors (audit, docs, e2e and css scripts) and does not use them. The `scripts/e2e` shard files are the closest match in theme, but the spec has no real interaction with them.

## Notes
- Coverage is compared over `physicalLines`, which is about 1.2× the non-blank `lines`. Sizing and the shard cap use `lines`.
- The tests import the exported constants (`SHARD_LINES`, `SPLIT_FACTOR`, `MAX_SHARDS_PER_WAVE`, `MAX_ERROR_RETRIES`) rather than hard-coding values. Some test titles interpolate them.
