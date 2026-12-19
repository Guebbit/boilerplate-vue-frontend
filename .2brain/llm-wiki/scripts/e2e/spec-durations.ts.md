---
source: scripts/e2e/spec-durations.ts
generated_at: 2026-12-19T04:24:49.401743+00:00
model: claude-code:claude-sonnet-5-5
---

# scripts/e2e/spec-durations.ts

## Purpose
Supplies per-spec measured durations to the e2e shard balancer. Weights are keyed by a spec's full relative path rather than its basename, so same-named specs (e.g. the many `a11y.cy.ts` files) can have different costs. It records durations from Cypress runs, reads them back, and merges them with committed medians and the hand-written `SECONDS` table.

## Key elements
- `SPEC_DURATIONS_FILE`: `reports/e2e/durations.jsonl`, an append-only JSON-lines report. It is gitignored.
- `SpecDuration`: the `{ spec, seconds }` entry shape.
- `recordSpecDuration(entry, file?)`: creates the directory if needed and appends one JSON line. Each write is a single short `appendFileSync`, so concurrent shards can't interleave partial lines.
- `readSpecDurations(file?)`: reads the report into a spec→seconds map. Later entries win, unparseable lines are skipped, and a missing file gives `{}`.
- `SPEC_SECONDS_FILE`: the committed weights file, `spec-seconds.json` in the same directory as this script.
- `SESSION_MODES` / `SessionMode`: `'jwt' | 'cookie'`. Each mode boots a different backend and has its own weights.
- `SpecSecondsFile`: the committed file's shape, one spec→seconds table per session mode.
- `currentSessionMode(env?)`: returns `cookie` only when `E2E_SESSION_MODE === 'cookie'`, otherwise `jwt`.
- `readCommittedSpecSeconds(mode?, file?)`: reads one mode's committed table, or `{}` if the file is missing.
- `withModeSeconds(current, mode, medians)`: returns the weights file with one mode's table replaced. The other mode's table is kept, and missing tables default to `{}`.
- `medianSpecSeconds(file?, only?)`: computes the median seconds per spec across all recorded runs. It can filter to the specs in `only`. Medians are rounded to whole seconds and keys are sorted so diffs stay stable.
- `resolveSpecSeconds(files, recorded?, committed?)`: returns `{ seconds, unmeasured }`. For each spec it uses the first value found among local recordings, committed medians, and the `SECONDS` entry for the spec's basename (without the `.cy.ts` suffix). Specs with no value, or a value ≤ 0, go into `unmeasured`.

## Relationships
- **`shard-balancer.ts`**: this file imports its `SECONDS` table as the last-resort fallback. The balancer consumes the resolved weights.
- **`run-shards.ts`**: looks up weights by full spec path using this module. The header comment says it does this via the per-path numbers recorded here.
- **`cypress.config.ts`**: its `after:spec` hook records each spec's measured duration through `recordSpecDuration`. It reads `E2E_SESSION_MODE` the same way `currentSessionMode` does.
- **`write-spec-seconds.ts`**: the writer of the committed weights file. It uses the median and per-mode helpers (`medianSpecSeconds`, `withModeSeconds`) to refresh it.
- **`print-live-shard.ts`**: a neighbor in the dependency graph; the file shows no direct interaction with it beyond the shared weights.
- **Tests**: `tests/unit/scripts/e2e/spec-durations.spec.ts` covers this module. `tests/unit/scripts/e2e/live-shard.spec.ts` and `tests/unit/scripts/mutation/ci/waves.spec.ts` are neighbors of it in the graph.
- **`scripts/lighthouse/evaluate.ts`**: a graph neighbor with no interaction visible in this file.

## Notes
- A recorded duration of 0 s is treated as unmeasured, for example when a spec skipped itself.
- Specs that end up in `unmeasured` are left out of `seconds`. The balancer weighs them at the mean, and callers can warn about them.
- `readSpecDurations` keeps the latest value per spec. `medianSpecSeconds` uses the median, so one slow run (a cold runner or a retry) doesn't shift a weight.
- The JSON casts assume this module is the only writer of the durations report. The committed weights file is assumed to come from `write-spec-seconds.ts`.
- jwt and cookie medians are never pooled, because they come from different backends' timings.
