---
source: tests/unit/scripts/mutation/ci/waves.spec.ts
source_sha256: b9218395cc3abaf35d40bdfefd6430edefdd9780b97ca99e2036cf9072f1bf92
context_sha256: a237177380144efd50beff9ac56da92a89475b640c78ccd5b74d3ed75927cc76
generated_at: 2026-12-19T04:47:23.430360+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/scripts/mutation/ci/waves.spec.ts

## Purpose
Unit tests for `scripts/mutation/ci/waves.ts`, the planner behind the GitHub mutation-testing sweep. The core invariant under test is that no line of the scope is ever dropped. Each test either checks that coverage survives a planning step, or checks the rule that decides what a failed shard becomes (retry, split, or abandon).

## Key elements
- **Helpers**
  - `file(name, lines)` builds a `ScopeFile` whose `physicalLines` is `round(lines * 1.2)`.
  - `coverage(units)` returns the sorted set of covered line numbers per file, using `spanOf`. It is the "nothing was dropped" check.
  - `allLines(n)` returns `1..n`.
  - `everyShard(plan)` returns shards plus backlog.
  - `outcomes(entries)` builds a `Map` of shard name to `ShardOutcome`.
- **`unitsOf`**: a file of at most `SHARD_LINES` stays whole. A larger file becomes contiguous slices that cover every physical line exactly once.
- **`splitUnit`**: cuts a unit into `SPLIT_FACTOR` slices over the same lines. A unit too small to split is refused (the test asserts the result is `toBeUndefined`).
- **`packUnits`**: puts each slice alone in its shard. Shards of whole files never exceed `SHARD_LINES`, and every file is kept.
- **`firstWave`**: covers every line of the scope and gives shards unique names (the first is `w1-000`). It caps a wave at `MAX_SHARDS_PER_WAVE` and carries the overflow in `backlog`.
- **`nextWave`**: derives the next wave from the previous plan and its outcomes.
  - `reported` shards are dropped.
  - A timed-out multi-file shard is split into one shard per file.
  - A timed-out single file is sliced over the same lines.
  - A crashed shard is retried as-is, renamed for the new wave, with `errors` incremented. After `MAX_ERROR_RETRIES` it moves to `abandoned`.
  - A shard with no recorded outcome counts as crashed.
  - A timed-out slice too small to split is treated as a crash, so it cannot loop forever.
  - Retries run before the backlog, and backlog shards are renamed for the new wave.
- **`outcomeOf(exitCode, hasReport)`**
  - A report on disk wins over the exit code and gives `reported`.
  - Exit codes 124 and 137 without a report give `timeout`.
  - Any other code without a report gives `error`.
- **`strykerArguments(shard)`**: returns `{ mutate, slice }`. `mutate` is the comma-joined file list. `slice` is `''` for whole files, or `from-to` (e.g. `40-90`) for the `MUTATION_SLICE` setting.

## Relationships
Its only direct dependency is `scripts/mutation/ci/waves`, which supplies the types (`CiShard`, `ScopeFile`, `ShardOutcome`, `Unit`) and the functions and constants listed above. The listed graph neighbors (the `scripts/audit/*`, `scripts/docs/*` and `scripts/e2e/*` files and `scripts/css-sources.ts`) are not imported or referenced here.

## Notes
- The tests use the real exported constants (`SHARD_LINES`, `SPLIT_FACTOR`, `MAX_SHARDS_PER_WAVE`, `MAX_ERROR_RETRIES`) rather than hard-coded numbers, so they follow tuning changes.
- Coverage is measured in physical lines (`physicalLines`), not the non-blank `lines` count. `lines` is used for packing and caps.
- A slice runs alone in its shard because its `MUTATION_SLICE` setting applies to the whole run.
