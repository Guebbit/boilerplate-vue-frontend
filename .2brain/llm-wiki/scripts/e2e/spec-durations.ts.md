---
source: scripts/e2e/spec-durations.ts
source_sha256: 9540194ac212ea1bc4bd45bd9b8d6969f4b475dfdf7b15d2e719e6293031475e
context_sha256: 74e47099c22e1f8f3410df80f5f0aed53dc745fe6fc18637e277a7c6c887c16d
generated_at: 2026-12-14T09:37:54.815226+00:00
model: claude-code:claude-sonnet-5-5
---

# scripts/e2e/spec-durations.ts

## Purpose
Supplies per-spec measured durations to the e2e shard balancer so each spec is weighed by its real cost, keyed by full relative path rather than basename (so the many `a11y.cy.ts` files no longer share one weight). It records durations from Cypress runs to an append-only JSONL report, computes committed medians per session mode, and resolves the final weight table for the balancer.

## Key elements
- `SPEC_DURATIONS_FILE`: `reports/e2e/durations.jsonl` (gitignored), where every Cypress process appends results.
- `SpecDuration`: `{ spec, seconds }` entry shape.
- `recordSpecDuration(entry, file?)`: creates the directory and appends one JSON line with `appendFileSync`.
- `readSpecDurations(file?)`: reads the report into `spec → seconds`; the latest entry per spec wins, and unparseable lines are skipped.
- `SPEC_SECONDS_FILE`: the committed JSON weights file located next to this module.
- `SESSION_MODES` / `SessionMode`: `'jwt' | 'cookie'`. Each mode has its own weights because each boots a different backend.
- `SpecSecondsFile`: the committed file's shape, one table of median seconds per session mode.
- `currentSessionMode(env?)`: returns `cookie` only when `E2E_SESSION_MODE === 'cookie'`, otherwise `jwt`.
- `readCommittedSpecSeconds(mode?, file?)`: reads one mode's committed table, or `{}` if the file is missing.
- `withModeSeconds(current, mode, medians)`: returns the weights file with one mode's table replaced and the other left untouched.
- `medianSpecSeconds(file?, only?)`: median seconds per spec across all recorded runs. Values are rounded to whole seconds, keys are sorted, and an optional set filters which specs are included.
- `resolveSpecSeconds(files, recorded?, committed?)`: returns `{ seconds, unmeasured }`. Lookup order is this checkout's recordings, then committed medians, then the hand-written `SECONDS` table by basename. A value of 0 or less counts as unmeasured.

## Relationships
- `cypress.config.ts`: its `after:spec` hook records spec durations through this module. It reads `E2E_SESSION_MODE` the same way `currentSessionMode` does.
- `shard-balancer.ts`: provides the `SECONDS` fallback table imported here. Specs absent from `seconds` are weighed at the mean.
- `run-shards.ts`: looks up weights by full relative path using the resolved seconds. It can warn on `unmeasured` specs.
- `write-spec-seconds.ts`: the writer of the committed weights file, as noted in the code comments. It is the consumer of `medianSpecSeconds` and `withModeSeconds`.
- `print-live-shard.ts`, `scripts/lighthouse/evaluate.ts`: listed as graph neighbors, but this file shows no direct interaction with them.
- `tests/unit/scripts/e2e/spec-durations.spec.ts` and `live-shard.spec.ts`: unit tests. The `file`, `environment`, `recorded` and `committed` parameters are injectable so tests can point elsewhere.

## Notes
- Each line is appended in a single short `appendFileSync` so concurrent shards cannot interleave half-lines. This is the same approach the code attributes to `flaky-report.ts`.
- Parsing assumes this module is the only writer, so a line that parses is trusted to be a `SpecDuration` (no schema validation).
- `readSpecDurations` uses the latest measurement, while `medianSpecSeconds` uses the median so a single slow run (cold runner, retry) does not shift a weight.
- jwt and cookie tables are never pooled. They reflect different machines' timings.
- `readCommittedSpecSeconds` indexes the parsed file by mode directly. If the file exists but lacks that mode's key, it returns `undefined` rather than `{}`.
