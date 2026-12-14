---
source: tests/unit/scripts/e2e/spec-durations.spec.ts
source_sha256: 71b89ba9cfac2a2976886973619bf3623cafaa7bf43c77517c04bca82cf05211
context_sha256: 51a50ebb0e19d3c94afb423f0f36d8320f00250f486deebbde2955340375eee3
generated_at: 2026-12-14T09:19:39.511565+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/scripts/e2e/spec-durations.spec.ts

## Purpose
Vitest unit tests for `scripts/e2e/spec-durations.ts`, which supplies the per-spec-file weights the e2e shard balancer uses (instead of one number shared by basename). Tests run against temp paths, never the real `reports/` directory, and also check the committed weights file and the `write-spec-seconds.ts` CLI entry point.

## Key elements
- `reportFile()` / `scratch` / `afterEach`: helper that makes a `nested/durations.jsonl` path in a fresh temp dir. The `afterEach` removes those dirs and calls `vi.unstubAllEnvs()`.
- `keyedFile()`: helper that writes a weights JSON with different values for `jwt` (90) and `cookie` (40) for the same spec.
- `readSpecDurations` tests:
  - A missing report gives `{}`.
  - Results are keyed by full spec path, so two specs sharing a basename stay distinct.
  - The latest recording wins.
  - Unparseable lines are skipped rather than thrown on.
- `medianSpecSeconds` tests: the median is taken over runs, so one slow run doesn't move a spec. The optional `only` set filters out other specs.
- `resolveSpecSeconds` tests:
  - A 0 s measurement counts as unmeasured.
  - Precedence is local recordings, then committed medians, then the `SECONDS` basename table.
  - Specs found in none of these are returned in `unmeasured`.
- `currentSessionMode` tests: returns `jwt` by default and `cookie` only when `E2E_SESSION_MODE` is `cookie`.
- Per-mode weight tests:
  - `readCommittedSpecSeconds` reads only the requested mode. With no mode given it uses `E2E_SESSION_MODE`.
  - A missing file gives `{}`.
  - `withModeSeconds` replaces one mode and leaves the other untouched. With no existing file it starts the other mode empty.
- Committed weights file tests (the file at `SPEC_SECONDS_FILE`):
  - For each of `SESSION_MODES`, every listed spec must still exist on disk. Existence is checked via `globSync(FUNCTIONAL_SPEC_GLOBS)`, and a non-empty-table canary guards against passing vacuously.
  - The file's top-level keys must equal `SESSION_MODES`.
- `write-spec-seconds.ts` test: spawns the script through the local `tsx` binary with no `--mode`. It expects exit status 1, stderr containing `--mode must be one of`, and the committed weights file unchanged.

## Relationships
- `scripts/e2e/spec-durations.ts`: the module under test. It supplies `SESSION_MODES`, `SPEC_SECONDS_FILE`, `currentSessionMode`, `medianSpecSeconds`, `readCommittedSpecSeconds`, `readSpecDurations`, `recordSpecDuration`, `resolveSpecSeconds`, `withModeSeconds` and the `SpecSecondsFile` type.
- `scripts/e2e/shard-balancer.ts`: provides the `SECONDS` basename table, which is the fallback weight in `resolveSpecSeconds`.
- `scripts/e2e/cypress-spec-globs.ts`: provides `FUNCTIONAL_SPEC_GLOBS`, used to list real spec files when checking the committed weights for stale entries.

## Notes
- The committed-weights and CLI tests read the real `SPEC_SECONDS_FILE`, so they depend on repo state. The CLI test needs `tsx` installed locally.
- The repo root is derived from `import.meta.dirname` (four levels up).
- Glob results are normalized to `/` separators before comparison with committed spec keys.
