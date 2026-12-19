---
source: scripts/e2e/spec-durations.ts
generated_at: 2026-12-19T06:03:00.380667+00:00
model: claude-code:claude-sonnet-5-5
---

# scripts/e2e/spec-durations.ts

## Purpose
Supplies per-spec measured durations to the e2e shard balancer, keyed by the spec's full repo-relative path rather than its basename. Cypress's `after:spec` hook appends each spec's duration to a JSONL report, and this module reads that report back. It also reads and builds the committed median weights file, so the balancer improves as real runs accumulate and still works on a CI runner with no history.

## Key elements
- `SPEC_DURATIONS_FILE`: `reports/e2e/durations.jsonl`, the gitignored report that every Cypress process appends to.
- `SpecDuration`: the `{ spec, seconds }` shape of one report line.
- `recordSpecDuration(entry, file?)`: creates the directory if needed and appends one JSON line with `appendFileSync`.
- `readSpecDurations(file?)`: returns seconds per spec path. Later lines win, and unparseable lines are skipped.
- `SPEC_SECONDS_FILE`: the committed weights file, `spec-seconds.json` in this file's directory.
- `SESSION_MODES`, `SessionMode`, `SpecSecondsFile`: the modes `jwt` and `cookie`, and a weights file holding one table per mode.
- `currentSessionMode(env?)`: reads `E2E_SESSION_MODE`. `cookie` selects cookie mode and anything else selects `jwt`.
- `readCommittedSpecSeconds(mode?, file?)`: returns one mode's committed table, or `{}` if the file is missing.
- `withModeSeconds(current, mode, medians)`: returns the weights file with only the given mode's table replaced.
- `medianSpecSeconds(file?, only?)`: computes the median seconds per spec over all recorded runs. The result is rounded, has sorted keys, and can be filtered to the specs in `only`.
- `resolveSpecSeconds(files, recorded?, committed?)`: returns `{ seconds, unmeasured }` for the given spec paths.

## Relationships
- `shard-balancer.ts`: `resolveSpecSeconds` imports its hand-written `SECONDS` table (keyed by basename) as the last fallback.
- `cypress.config.ts`: its `after:spec` hook calls `recordSpecDuration`. It reads `E2E_SESSION_MODE` the same way `currentSessionMode` does.
- `run-shards.ts`: looks up spec weights by full path, using the resolved seconds and the `unmeasured` list. `print-live-shard.ts` is a related consumer in the same scripts folder.
- `write-spec-seconds.ts`: the writer of the committed weights file, using `medianSpecSeconds` and `withModeSeconds`.
- Tests in `tests/unit/scripts/e2e/spec-durations.spec.ts` and `tests/unit/scripts/e2e/live-shard.spec.ts` cover this module and its consumers. `scripts/lighthouse/evaluate.ts` and `tests/unit/scripts/mutation/ci/waves.spec.ts` are graph neighbors, but nothing in this file shows how they interact with it.

## Notes
- Weight lookup order in `resolveSpecSeconds`: this checkout's recordings, then the committed medians, then `SECONDS` by basename (with the `.cy.ts` suffix stripped).
- A recorded or committed value of `0` or less counts as unmeasured, so a spec that skipped itself does not get a weight of 0.
- Unmeasured specs are left out of `seconds`, so the balancer weighs them at the mean. They are listed in `unmeasured` so callers can warn.
- Each record is one short `appendFileSync` line so that concurrent shards cannot interleave partial lines. This is the same approach as `flaky-report.ts`.
- The committed table uses the median rather than the latest value, so one slow run does not shift a weight. The report reader uses the latest value.
- jwt and cookie tables are never pooled, because their timings come from different backends.
- The parsed JSON is cast to `SpecDuration` and `SpecSecondsFile` without validation, on the assumption that this repo's own writers produced the files.
- `readCommittedSpecSeconds` returns `undefined` rather than `{}` if the file exists but has no table for the requested mode. The type does not reflect this.
