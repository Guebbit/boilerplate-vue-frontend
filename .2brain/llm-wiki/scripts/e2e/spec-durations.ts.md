---
source: scripts/e2e/spec-durations.ts
source_sha256: 9540194ac212ea1bc4bd45bd9b8d6969f4b475dfdf7b15d2e719e6293031475e
context_sha256: d11c3622511f2bdd09e9cda1449b327d6bef1046330da9d4d39e3fe5b0ffb628
generated_at: 2026-12-24T23:16:04.672956+00:00
model: claude-code:claude-sonnet-5-5
---

# scripts/e2e/spec-durations.ts

## Purpose
Supplies per-spec timing data for the e2e shard balancer. It records measured Cypress spec durations to an append-only JSONL report, reads them back, computes medians, and resolves the final weight table the balancer uses. Weights are keyed by a spec's full repo-relative path, not its basename, so same-named specs (e.g. the many `a11y.cy.ts` files) get their own weights.

## Key elements
- `SPEC_DURATIONS_FILE`: `reports/e2e/durations.jsonl` (gitignored). Every Cypress process appends to it.
- `SpecDuration`: the `{ spec, seconds }` record written per line.
- `recordSpecDuration(entry, file?)`: creates the directory if needed and appends one JSON line.
- `readSpecDurations(file?)`: reads the report into `Record<spec, seconds>`. The latest entry per spec wins, and unparseable lines are skipped.
- `SPEC_SECONDS_FILE`: the committed weights file next to this file (`spec-seconds.json` in the same directory). It holds median weights so CI runners with no history can still balance.
- `SESSION_MODES` / `SessionMode` / `SpecSecondsFile`: the `jwt` and `cookie` modes, and the committed file's shape, with one table per mode.
- `currentSessionMode(env?)`: returns `cookie` only if `E2E_SESSION_MODE === 'cookie'`, otherwise `jwt`.
- `readCommittedSpecSeconds(mode?, file?)`: returns one mode's committed table, or `{}` if the file is missing.
- `withModeSeconds(current, mode, medians)`: returns the weights file with only the given mode's table replaced. It defaults the missing mode to `{}`.
- `medianSpecSeconds(file?, only?)`: returns the median seconds per spec across all recorded runs. Values are rounded to whole seconds and keys are sorted for stable diffs. `only` optionally restricts which specs are included.
- `resolveSpecSeconds(files, recorded?, committed?)`: returns `{ seconds, unmeasured }`. Each spec's value comes from, in order, local recordings, committed medians, then the hand-written `SECONDS` table by basename. A missing or non-positive value puts the spec in `unmeasured`.

## Relationships
- `cypress.config.ts`: its `after:spec` hook records each spec's measured duration through `recordSpecDuration`. It reads `E2E_SESSION_MODE` the same way `currentSessionMode` does.
- `shard-balancer.ts`: provides the fallback `SECONDS` table, keyed by basename, that `resolveSpecSeconds` uses.
- `run-shards.ts`: looks up weights by full spec path using this module's output.
- `print-live-shard.ts`: a sibling script in the same dependency graph.
- `write-spec-seconds.ts`: writes the committed weights file (the "our own writer" noted in the code). It is the consumer of `medianSpecSeconds` and `withModeSeconds`.
- `tests/unit/scripts/e2e/spec-durations.spec.ts` and `live-shard.spec.ts`: unit tests for this module and the live-shard flow.
- `scripts/lighthouse/evaluate.ts` and `tests/unit/scripts/mutation/ci/waves.spec.ts`: related only through the dependency graph. Nothing in this file shows a direct interaction.

## Notes
- Appends are single short `appendFileSync` calls so concurrent shards can't interleave partial lines. The same approach is used in `flaky-report.ts`.
- The code relies on this module being the only writer of the report. Parsed lines are cast to `SpecDuration` without validation.
- A recorded value of 0 counts as no measurement, because a spec that skipped itself reports 0 s. In `resolveSpecSeconds` a 0 in `recorded` is not skipped over: `??` stops at the first non-nullish value, so `known <= 0` marks the spec unmeasured instead of falling through to the committed or hand-written value.
- Unmeasured specs are omitted from `seconds`. The balancer weighs them at the mean, and callers can warn using `unmeasured`.
- `readSpecDurations` takes the latest measurement, while `medianSpecSeconds` takes the median so one slow run doesn't skew a weight.
- jwt and cookie weights are never pooled, since their timings come from different backends.
- `readCommittedSpecSeconds` casts the parsed file without validation. A file that lacks the requested mode key would return `undefined` rather than `{}`.
