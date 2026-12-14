---
source: scripts/e2e/spec-durations.ts
source_sha256: 9540194ac212ea1bc4bd45bd9b8d6969f4b475dfdf7b15d2e719e6293031475e
context_sha256: 74e47099c22e1f8f3410df80f5f0aed53dc745fe6fc18637e277a7c6c887c16d
generated_at: 2026-12-14T07:50:07.513896+00:00
model: claude-code:claude-sonnet-5-5
---

# scripts/e2e/spec-durations.ts

## Purpose
Supplies the per-spec timing data the e2e shard balancer uses to weigh specs. It records measured Cypress spec durations to an append-only JSONL report, reads them back, computes medians, and resolves a final seconds-per-spec lookup. Weights are keyed by full repo-relative spec path rather than basename, so same-named specs (e.g. the many `a11y.cy.ts` files) get distinct weights.

## Key elements
- `SPEC_DURATIONS_FILE`: `reports/e2e/durations.jsonl`, the gitignored report all Cypress processes append to.
- `SpecDuration`: `{ spec, seconds }` entry shape.
- `recordSpecDuration(entry, file?)`: creates the directory if needed and appends one JSON line with `appendFileSync`. A single short append avoids interleaving when shards write concurrently.
- `readSpecDurations(file?)`: reads the report into spec → seconds. The latest entry per spec wins, unparseable lines are skipped, and a missing file gives `{}`.
- `SPEC_SECONDS_FILE`: the committed JSON file of median weights, located next to this module, so CI runners with no history still balance.
- `SESSION_MODES` / `SessionMode` / `SpecSecondsFile`: `jwt` and `cookie` modes, each with its own table of weights.
- `currentSessionMode(env?)`: returns `cookie` only if `E2E_SESSION_MODE === 'cookie'`, otherwise `jwt`.
- `readCommittedSpecSeconds(mode?, file?)`: returns one mode's committed table, or `{}` if the file is missing.
- `withModeSeconds(current, mode, medians)`: returns the weights file with only one mode's table replaced. Modes are never pooled.
- `medianSpecSeconds(file?, only?)`: median seconds per spec across all recorded runs, rounded to whole seconds with keys sorted for stable diffs. It can be restricted to a set of specs.
- `resolveSpecSeconds(files, recorded?, committed?)`: returns `{ seconds, unmeasured }`. Lookup order is this checkout's recordings, then committed medians, then the hand-written `SECONDS` table by spec basename. A value that is missing or ≤ 0 puts the spec in `unmeasured`.

## Relationships
- `shard-balancer.ts`: imports `SECONDS`, the basename-keyed fallback table.
- `cypress.config.ts`: its `after:spec` hook records spec durations here. It reads `E2E_SESSION_MODE` the same way as `currentSessionMode`.
- `run-shards.ts`: keys weight lookups by full path; the doc comments name it as the consumer of these per-path numbers.
- `write-spec-seconds.ts`: the writer of the committed weights file, one table per session mode. It is the natural user of `medianSpecSeconds` and `withModeSeconds`.
- `print-live-shard.ts`, `scripts/lighthouse/evaluate.ts`, and the two unit specs (`spec-durations.spec.ts`, `live-shard.spec.ts`) are graph neighbors. The file itself does not show how they use it, except that `spec-durations.spec.ts` is the test for this module.

## Notes
- Because the report accumulates across runs, `readSpecDurations` trusts the most recent value, while `medianSpecSeconds` uses the median so one slow run (cold runner, retry) does not shift a weight.
- A recorded 0 s counts as unmeasured, since a spec that skipped itself is not a measurement.
- Unmeasured specs are left out of `seconds`; the balancer weighs them at the mean. `unmeasured` lets callers warn about them.
- Parsed lines are cast to `SpecDuration` without validation, on the assumption that this module is the file's only writer.
- `readCommittedSpecSeconds` casts the parsed JSON to `SpecSecondsFile` and indexes by mode without checking its shape.
