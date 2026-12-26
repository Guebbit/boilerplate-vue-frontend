---
source: scripts/e2e/spec-durations.ts
source_sha256: 9540194ac212ea1bc4bd45bd9b8d6969f4b475dfdf7b15d2e719e6293031475e
context_sha256: d11c3622511f2bdd09e9cda1449b327d6bef1046330da9d4d39e3fe5b0ffb628
generated_at: 2026-12-24T23:26:18.874069+00:00
model: claude-code:claude-sonnet-5-5
---

# scripts/e2e/spec-durations.ts

## Purpose
Supplies real per-spec-path durations to the e2e shard balancer. Cypress runs append measured timings to a JSONL report, and this module reads them back. It also manages committed median weights per session mode (`jwt`/`cookie`) and resolves the final seconds-per-spec table. Weights are keyed by full relative path rather than basename, so same-named specs (e.g. the many `a11y.cy.ts`) can have different weights.

## Key elements
- `SPEC_DURATIONS_FILE`: `reports/e2e/durations.jsonl` (gitignored). Every Cypress process appends to it.
- `SpecDuration`: the `{ spec, seconds }` record written per line.
- `recordSpecDuration(entry, file?)`: creates the directory if needed and appends one JSON line with `appendFileSync`.
- `readSpecDurations(file?)`: reads the report into `Record<spec, seconds>`. Later lines win, and unparsable lines are skipped.
- `SPEC_SECONDS_FILE`: the committed medians JSON file, located next to this module. It is named `spec-seconds.json` in the source.
- `SESSION_MODES`, `SessionMode`, `SpecSecondsFile`: the `jwt`/`cookie` modes and the committed file's shape, one table per mode.
- `currentSessionMode(env?)`: returns `cookie` only if `E2E_SESSION_MODE === 'cookie'`, otherwise `jwt`.
- `readCommittedSpecSeconds(mode?, file?)`: returns one mode's committed table, or `{}` if the file is missing.
- `withModeSeconds(current, mode, medians)`: returns the weights file with one mode's table replaced and the other left alone. Missing modes default to `{}`.
- `medianSpecSeconds(file?, only?)`: computes the median seconds per spec over all recorded runs. Results are rounded to whole seconds with keys sorted for stable diffs. `only` optionally restricts which specs are included.
- `resolveSpecSeconds(files, recorded?, committed?)`: returns `{ seconds, unmeasured }`. Lookup order is this checkout's recordings, then committed medians, then the hand-written `SECONDS` table by basename (extension stripped).

## Relationships
- `shard-balancer.ts`: imports `SECONDS`, the hand-written basename table used as the last fallback.
- `cypress.config.ts`: its `after:spec` hook records each spec's measured duration through `recordSpecDuration`. It reads `E2E_SESSION_MODE` the same way `currentSessionMode` does.
- `run-shards.ts`: looks up weights by full spec path via this module's resolution. Specs listed in `unmeasured` are weighed at the mean by the balancer.
- `write-spec-seconds.ts`: the writer of the committed weights file, in the `SpecSecondsFile` shape that `readCommittedSpecSeconds` parses. It builds that file from the durations report using `medianSpecSeconds` and `withModeSeconds`.
- `print-live-shard.ts`, `scripts/lighthouse/evaluate.ts`: listed as graph neighbors. Their exact usage is not visible in this file.
- Tests: `tests/unit/scripts/e2e/spec-durations.spec.ts` covers this module directly. `tests/unit/scripts/e2e/live-shard.spec.ts` and `tests/unit/scripts/mutation/ci/waves.spec.ts` are related neighbors.

## Notes
- Appends are single short lines so concurrent shards can't interleave partial writes. The same approach is used by `flaky-report.ts`.
- A recorded or committed value of 0 or less counts as unmeasured, because a spec that skipped itself gives no real timing.
- `readSpecDurations` keeps the latest measurement per spec. `medianSpecSeconds` takes the median instead, so one slow run (cold runner, retry) doesn't shift the committed weight.
- jwt and cookie medians are never pooled, since they come from different backends and timings.
- JSON lines are cast to `SpecDuration` without validation, on the assumption that this module is the only writer.
- `readCommittedSpecSeconds` returns `undefined` rather than `{}` if the weights file exists but has no entry for the requested mode. It is typed as always returning a record.
