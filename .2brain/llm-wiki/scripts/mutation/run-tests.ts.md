---
source: scripts/mutation/run-tests.ts
source_sha256: c637f51380da386fbf45a6c12bfaf638ca84e0b34ef64f7c95cb1965b1e579ca
context_sha256: e2cab637ef0df547c3336d8742d5f8ba402e7cdfa96fdc7f7cd832a8bee5efdc
generated_at: 2026-12-19T06:06:05.362558+00:00
model: claude-code:claude-sonnet-5-5
---

# scripts/mutation/run-tests.ts

## Purpose
Executable wrapper (`tsx`) behind `npm run test:mutation` that launches Stryker instead of calling `stryker run` directly. It does four things a JSON config can't: reads machine-specific settings from `.env`, clears leftover sandboxes, aborts a run stuck in an out-of-memory restart loop, and keeps the mutation report whole after a partial (`--mutate`) run. A backend repo has a similar wrapper with a different scratch root and OOM hint.

## Key elements
- `REPO_ROOT` / `SANDBOX_ROOT`: the repo root (two levels above this file) and `.stryker-tmp/`, which is removed before each run.
- `process.loadEnvFile()`: loads `.env` into `process.env`. A missing file is silently ignored, which is the normal case in CI.
- `positiveInteger`: parses an env var into a positive integer, or `undefined` if the value is unset, empty or invalid.
- `resolveConcurrency`: uses `STRYKER_CONCURRENCY` if set. Otherwise it takes the lower of `CPUs - 1` and `(total RAM - OS_RESERVE_MB) / STRYKER_WORKER_PEAK_MB_ESTIMATE` (2500 MB, an estimate), with a floor of 1.
- `strykerArguments`: `run`, then `--concurrency <n>` unless the caller passed a `--concurrency*` flag, then all the caller's CLI args.
- `childEnvironment`: adds `--max-old-space-size=<STRYKER_WORKER_HEAP_MB>` to `NODE_OPTIONS` when that variable is set.
- `partial` / `previous`: detect `--mutate`, `-m` or `--mutate=`, and snapshot the existing report and its mtime before the run.
- `keepReportWhole`: if Stryker wrote a new report, merges it over the previous one with `overlayReport`, rewrites the JSON, and redraws the HTML page with `renderHtml`.
- `OOM_LIMIT` (6) / `OOM_WINDOW_MS` (10 min): thresholds for the OOM guard.
- `main`: removes the sandbox, logs the settings, spawns `npx stryker` with stdout piped (forwarded unchanged) and counts `ran out of memory` occurrences. If the limit is hit within the window, it prints guidance and sends `SIGTERM`. On exit it merges the report and mirrors Stryker's exit code.

## Relationships
- `./baseline`: supplies `MUTATION_REPORT_PATH`, the report location used for reading, writing and logging.
- `./ci/merge`: supplies `overlayReport`, `renderHtml` and the `StrykerReport` type, used to merge partial runs.
- `../fail-script`: `failScript` is the `.catch` handler for `main()`.

## Notes
- An explicit CLI `--concurrency` beats the env var and the computed value. This keeps CI's `--concurrency 3` authoritative on runners with no `.env`.
- The OOM abort fires only if the restart count reaches 6 within the first 10 minutes. When it fires, the process exits 1 and skips report merging.
- The sandbox is cleared up front because Stryker only removes `.stryker-tmp/` on a clean exit, so killed runs leave copies behind.
- The OOM guard is defensive. Per the file's comments, this repo hasn't hit the loop, and enabling vitest's `typecheck` option is the setting that could cause it.
- Only stdout is piped and scanned. stdin and stderr are inherited.
