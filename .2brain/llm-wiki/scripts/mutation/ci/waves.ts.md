---
source: scripts/mutation/ci/waves.ts
source_sha256: 98651cc820ac3c7ad8a38fce0c677bc6b87b9f4f1f9fc945cd14c23312cb385d
context_sha256: c77ae86df80a63c1cdad951373db81a6c61e549b1ce9d7b7892884e20461c3bb
generated_at: 2026-12-19T04:27:39.111135+00:00
model: claude-code:claude-sonnet-5-5
---

# scripts/mutation/ci/waves.ts

## Purpose
The pure planner for the GitHub mutation-testing sweep. It decides what each wave's matrix runs and what a failed shard becomes in the next wave. Per-line cost varies about 10× between files and nothing cheap predicts it, so the plan is allowed to be wrong. A shard that runs out of time comes back as smaller pieces. The file does no I/O. `cli.ts` does the reading and writing.

Vocabulary:
- **Unit:** a whole file, or a line slice of one.
- **Shard:** one matrix job. It holds several whole files or exactly one slice.
- **Wave:** one matrix of at most `MAX_SHARDS_PER_WAVE` shards.

## Key elements
- **Constants**
  - `MAX_SHARDS_PER_WAVE` (256): GitHub's per-matrix job cap.
  - `SHARD_LINES` (600): non-blank lines per shard, and the size a big file is sliced to.
  - `SPLIT_FACTOR` (4): how many pieces a timed-out shard is cut into.
  - `MAX_ERROR_RETRIES` (1): how many non-timeout failures are retried.
  - `MIN_SLICE_LINES` (8, private): the minimum slice size used to decide whether a slice can be split.
- **Types**
  - `ScopeFile`: a file's path, non-blank `lines` (the cost proxy) and `physicalLines`.
  - `Unit`: a `ScopeFile` plus an optional `slice`.
  - `CiShard`: a shard's `name` (`w<wave>-<index>`), its `units` and its `errors` count.
  - `ShardOutcome`: `'reported' | 'timeout' | 'error'`.
  - `WavePlan`: `wave`, `scope`, `shards`, `backlog` and `abandoned`. It is uploaded as each wave's plan artifact.
- **Functions**
  - `spanOf(unit)`: returns the unit's slice, or `1..physicalLines` for a whole file.
  - `unitsOf(file)`: returns a file whole if `lines <= SHARD_LINES`. Otherwise it cuts the file into `ceil(lines / SHARD_LINES)` slices.
  - `splitUnit(unit)`: cuts a unit into `SPLIT_FACTOR` slices. It returns `undefined` when the span is shorter than `SPLIT_FACTOR * MIN_SLICE_LINES`.
  - `packUnits(units)`: puts each slice in its own shard. It packs whole files first-fit-decreasing under `SHARD_LINES`, which is a hard cap. Slices come first in the result.
  - `firstWave(scope)`: slices and packs the whole scope into wave 1.
  - `nextWave(previous, outcomes)`: builds the next wave from each previous shard's retry, then the carried-over backlog. It accumulates `abandoned`.
  - `outcomeOf(exitCode, hasReport)`: a report on disk means `reported`. Exit code 124 or 137 means `timeout`. Anything else is `error`.
  - `strykerArguments(shard)`: returns the comma-joined `--mutate` list and the `MUTATION_SLICE` string (`from-to`, or empty for whole files).

## Relationships
- `cli.ts` does the file and artifact I/O around these functions. This file's header says so.
- `slice-ignorer.ts` supplies the `LineSlice` type. The sliced `--mutate`/`MUTATION_SLICE` handling is documented there.
- `merge.ts` and `merge.spec.ts` sit in the same dependency graph. The `WavePlan` comment says the plan carries the whole `scope` forward "so the merge can tell a finished file". That is the only link the file states.
- `waves.spec.ts` is the unit test for this module.

## Notes
- **Retry rules** (`retryOf`):
  - A timed-out shard with several units becomes one shard per unit, each with `errors: 0`.
  - A timed-out single unit is split into `SPLIT_FACTOR` slices. If it is too small to split, it falls through to the error path.
  - An error, or a missing outcome (a runner lost mid-job), is retried unchanged, with `errors` incremented, until `MAX_ERROR_RETRIES` is reached. After that the shard goes to `abandoned`.
- `cut` shares `lines` across the pieces in proportion, with a minimum of 1. Slice estimates therefore stay comparable to whole-file estimates.
- Shard names are `w<wave>-<index>` with the index padded to three digits. Anything past 256 in a wave goes to `backlog`, and the next wave runs it after the retries.
- The `SHARD_LINES` value rests on an assumed rate of about 7 s per line (60-minute-class jobs against a 330-minute limit). Static-heavy files can run up to about 5× slower, and the retry logic is designed to handle that.
- `strykerArguments` reads only `units[0].slice`. This works because a slice is always alone in its shard.
