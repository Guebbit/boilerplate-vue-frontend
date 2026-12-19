---
source: scripts/mutation/run-tests.ts
source_sha256: c637f51380da386fbf45a6c12bfaf638ca84e0b34ef64f7c95cb1965b1e579ca
context_sha256: e2cab637ef0df547c3336d8742d5f8ba402e7cdfa96fdc7f7cd832a8bee5efdc
generated_at: 2026-12-19T04:28:31.081458+00:00
model: claude-code:claude-sonnet-5-5
---

# scripts/mutation/run-tests.ts

## Purpose
Wrapper script behind `npm run test:mutation` that runs Stryker (`npx stryker run`) instead of calling it bare. It does four things a JSON config can't: reads machine-specific settings from `.env`, clears leftover sandboxes, aborts on an out-of-memory restart loop, and keeps the mutation report whole after partial (`--mutate`) runs.

## Key elements
- `REPO_ROOT` / `SANDBOX_ROOT`: repo root (two levels up from this file) and `.stryker-tmp/`, Stryker's scratch directory.
- `process.loadEnvFile()`: loads `.env` into `process.env`. A missing file is ignored, which is the normal case in CI.
- `resolveConcurrency()`: returns `STRYKER_CONCURRENCY` if set. Otherwise it returns `max(1, min(CPUs - 1, (totalRAM - 2048 MB reserve) / 2500 MB per-worker estimate))`.
- `STRYKER_WORKER_PEAK_MB_ESTIMATE` (2500): an estimate, not a measurement.
- `STRYKER_WORKER_HEAP_MB`: when set, appended to the child's `NODE_OPTIONS` as `--max-old-space-size`.
- `strykerArguments`: `run`, then a computed `--concurrency` (omitted if the caller passed any `--concurrency*` flag), then all passthrough CLI args.
- `OOM_LIMIT` (6) / `OOM_WINDOW_MS` (10 min): the OOM loop threshold.
- `partial` / `previous`: detect `--mutate`, `-m` or `--mutate=` and snapshot the existing report and its mtime before the run.
- `keepReportWhole()`: after a partial run that wrote a new report, merges it over the previous one with `overlayReport`. It rewrites the JSON report and redraws `index.html` with `renderHtml`, then logs the file count.
- `main()`: removes `.stryker-tmp`, logs the settings, spawns Stryker with stdout piped, and mirrors its exit code.

## Relationships
- `./baseline`: supplies `MUTATION_REPORT_PATH`, which locates the report file. The HTML page is placed beside it.
- `./ci/merge`: supplies `overlayReport`, `renderHtml` and the `StrykerReport` type, used to merge partial-run results.
- `../fail-script`: `failScript` is the `.catch` handler for `main()`.

## Notes
- Precedence for concurrency is CLI flag, then `STRYKER_CONCURRENCY`, then the computed value. The committed `stryker.config.json` value (`concurrency: 6`) is not used when the wrapper supplies a flag. An explicit CLI flag (such as the CI workflow's `--concurrency 3`) stays authoritative on a runner with no `.env`.
- A sibling backend wrapper exists at `scripts/mutation/run-tests.ts` in the backend repo. It has the same shape but cleans a different scratch root and has its own OOM hint.
- Stryker's stdout is piped so `ran out of memory` lines can be counted. Chunks are forwarded unchanged, but stderr and stdin are inherited.
- The OOM abort fires only if the count reaches 6 within the first 10 minutes. Once triggered it sends SIGTERM and exits 1 without merging the report.
- Normal exit runs `keepReportWhole()` and then exits with Stryker's code, or 1 if there is none.
- The guard is precautionary. The repo has not hit the loop, and the abort message names vitest's `typecheck` option as the first thing to check.
- Heap capping only controls how quickly a leak shows up. It doesn't fix a leak. Without it, Node derives its limit from total RAM.
