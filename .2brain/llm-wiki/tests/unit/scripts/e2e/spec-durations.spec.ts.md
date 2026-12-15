---
source: tests/unit/scripts/e2e/spec-durations.spec.ts
source_sha256: 71b89ba9cfac2a2976886973619bf3623cafaa7bf43c77517c04bca82cf05211
context_sha256: 51a50ebb0e19d3c94afb423f0f36d8320f00250f486deebbde2955340375eee3
generated_at: 2026-12-14T12:35:47.089818+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/scripts/e2e/spec-durations.spec.ts

## Purpose
Vitest unit tests for `scripts/e2e/spec-durations.ts`, which supplies the per-spec-file weights the E2E shard balancer uses (instead of one number shared by basename). Recording tests run against temp report paths, never the real `reports/` directory.

## Key elements
- **`reportFile()` / `scratch` / `afterEach`**: create a fresh temp `nested/durations.jsonl` path, then remove the temp directories and unstub env vars after each case.
- **`readSpecDurations` tests**: an unwritten report gives `{}`. Results are keyed by full spec path, so two `a11y.cy.ts` files in different modules stay distinct. The latest recording wins for a repeated spec. Unparseable lines are skipped.
- **`medianSpecSeconds` tests**: the median is taken over runs, so one slow run doesn't move a spec's weight (for example, 10, 90 and 12 give 12). An optional `only` set filters out other specs.
- **`resolveSpecSeconds` tests**: a 0 s measurement counts as unmeasured. Precedence is local recordings, then committed medians, then the `SECONDS` table by basename. Anything left over is returned in `unmeasured`.
- **`currentSessionMode` test**: returns `jwt` by default and `cookie` only when `E2E_SESSION_MODE` is `cookie`.
- **Per-session-mode weights tests** (using `keyedFile()`, which writes a `SpecSecondsFile` with `jwt` and `cookie` tables):
  - `readCommittedSpecSeconds` reads only the requested mode.
  - With no mode argument it falls back to `E2E_SESSION_MODE`, and an empty value means `jwt`.
  - A missing file gives `{}`.
  - `withModeSeconds` replaces one mode and leaves the other untouched. With no existing file it starts the other mode empty.
- **Committed weights file checks** (the file at `SPEC_SECONDS_FILE`):
  - For each of `SESSION_MODES`, every committed spec must still exist on disk. The globs come from `FUNCTIONAL_SPEC_GLOBS`, and a non-empty-table canary guards against passing vacuously.
  - The file's keys must be exactly the `SESSION_MODES`.
- **Entry-point test for the weights-writing script**: spawns the `write-spec-seconds` script through the repo's `tsx` binary with no `--mode`. It expects exit status 1, stderr containing `--mode must be one of`, and the committed weights file left unchanged.

## Relationships
- `scripts/e2e/spec-durations.ts`: the module under test. Imports are `SESSION_MODES`, `SPEC_SECONDS_FILE`, `currentSessionMode`, `medianSpecSeconds`, `readCommittedSpecSeconds`, `readSpecDurations`, `recordSpecDuration`, `resolveSpecSeconds`, `withModeSeconds` and the `SpecSecondsFile` type.
- `scripts/e2e/shard-balancer.ts`: supplies the `SECONDS` basename table, which the fallback-precedence test uses as the last-resort weight.
- `scripts/e2e/cypress-spec-globs.ts`: supplies `FUNCTIONAL_SPEC_GLOBS`, used to list existing specs for the stale-entry check.

## Notes
- The committed-file tests read the real weights file, so they fail if it goes stale, for example when a spec is deleted without refreshing it.
- The entry-point test depends on `tsx` being installed in the repo's dependencies.
