---
source: tests/unit/scripts/mutation/ci/waves.spec.ts
source_sha256: b9218395cc3abaf35d40bdfefd6430edefdd9780b97ca99e2036cf9072f1bf92
context_sha256: d3d7c133cb982c9df6b8cd22ebc8b3fa34bf3de0f899461dea852b7927f78950
generated_at: 2026-12-24T04:28:55.367497+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/scripts/mutation/ci/waves.spec.ts

## Purpose
Unit tests for `scripts/mutation/ci/waves.ts`, the planner for the GitHub mutation-testing sweep. The central invariant is that no line of the scope is ever dropped. The tests check that coverage survives each planning step, and that one rule decides what a shard failure becomes: retry, split, or abandon.

## Key elements
- **Helpers**
  - `file(name, lines)` builds a `ScopeFile` whose `physicalLines` is `round(lines * 1.2)`.
  - `coverage(units)` returns the sorted set of covered lines per file, using `spanOf`.
  - `allLines(n)` returns the lines 1..n.
  - `everyShard(plan)` returns `shards` plus `backlog`.
  - `outcomes(entries)` builds a `Map` of shard name to `ShardOutcome`.
- **`unitsOf`**
  - A file that fits `SHARD_LINES` stays whole.
  - A bigger file is cut into contiguous slices that cover each physical line exactly once.
- **`splitUnit`**
  - Cuts a unit into `SPLIT_FACTOR` slices over the same lines.
  - Refuses a unit too small to split (the test expects `toBeUndefined`).
- **`packUnits`**
  - Puts each slice alone in its shard.
  - Never fills a shard of whole files past `SHARD_LINES`.
  - Keeps every file.
- **`firstWave`**
  - Covers every line of the scope.
  - Gives shards unique names, starting at `w1-000`.
  - Caps a wave at `MAX_SHARDS_PER_WAVE` shards and moves the rest to `backlog`.
- **`nextWave`** (takes the previous plan and an outcomes map)
  - A `reported` shard is dropped.
  - A `timeout` on a multi-file shard re-runs each file on its own.
  - A `timeout` on a single file slices it with the same coverage.
  - An `error` retries the shard unchanged, renamed for the next wave (`w2-000`) with `errors` incremented. The tests cover `MAX_ERROR_RETRIES` retry and then give up, moving the shard to `abandoned`.
  - A shard with no recorded outcome counts as a crash.
  - A timed-out slice too small to split is treated as a crash, so it can't retry forever.
  - Retries run before the backlog, and backlog shards are renamed for the new wave.
- **`outcomeOf(exitCode, hasReport)`**
  - A report on disk wins over any exit code and gives `reported`.
  - Exit codes 124 and 137 without a report give `timeout`.
  - Any other code without a report gives `error`.
- **`strykerArguments(shard)`**
  - Returns `{ mutate, slice }`.
  - `mutate` is the comma-joined file names.
  - `slice` is `''` for whole files, or `'from-to'` (for example `'40-90'`) for a slice.

## Relationships
The spec imports only from `scripts/mutation/ci/waves`: the constants, the planner functions, and the `CiShard`, `ScopeFile`, `ShardOutcome` and `Unit` types. It has no direct interaction with the listed `scripts/audit/*`, `scripts/docs/*`, `scripts/e2e/*` or `scripts/css-sources.ts` files. They sit in the same graph neighborhood but are not imported here.

## Notes
- Line coverage is measured on `physicalLines`, not the non-blank `lines` count. `lines` is what the packing cap counts.
- Slices are always packed alone because the run-wide `MUTATION_SLICE` value covers the whole run.
- Expected shard names follow the `w<wave>-<index>` pattern.
