---
source: scripts/mutation/run-tests.ts
source_sha256: d299bbe3d75763dd5a5921e28a79f5c512419873d4d4f2805443cf87d1837d17
context_sha256: ac39acb4d826560c5cebfc3644538dfa8806eed2ee49140391825222feecbd85
generated_at: 2026-12-14T07:58:06.507393+00:00
model: claude-code:claude-sonnet-5-5
---

# scripts/mutation/run-tests.ts

## Purpose
Wrapper behind `npm run test:mutation` that launches Stryker (`npx stryker run`) instead of calling it bare. It adds four things a JSON config can't do: machine-specific settings from `.env`, clearing leftover sandboxes, aborting an out-of-memory restart loop, and keeping the mutation report whole after a partial (`--mutate`) run.

## Key elements
- `REPO_ROOT` / `SANDBOX_ROOT` — repo root (two levels up from this file) and `.stryker-tmp/`, Stryker's scratch directory. The sandbox is deleted before every run.
- `process.loadEnvFile()` — loads `.env` into `process.env`. A missing file is ignored, which is the normal case in CI.
- `positiveInteger` — parses an env value as a positive integer, or returns `undefined`.
- `resolveConcurrency` — returns `STRYKER_CONCURRENCY` if set. Otherwise it returns the lower of `CPUs - 1` and `(total RAM - OS_RESERVE_MB) / STRYKER_WORKER_PEAK_MB_ESTIMATE`, with a minimum of 1.
- `heapMb` — comes from `STRYKER_WORKER_HEAP_MB`. When set, `--max-old-space-size` is appended to `NODE_OPTIONS` for the child process.
- `strykerArguments` — `run`, then a computed `--concurrency` (skipped if the caller passed any `--concurrency*` flag), then all passthrough CLI args.
- `OOM_LIMIT` (6) / `OOM_WINDOW_MS` (10 min) — thresholds for the fail-fast guard.
- `partial` / `previous` / `keepReportWhole` — a partial run is detected from `--mutate`, `-m` or `--mutate=`. The existing report and its mtime are captured beforehand. After the run, if Stryker wrote a new report, it is merged with `overlayReport` and the HTML page is redrawn with `renderHtml`.
- `main` — removes the sandbox, logs the chosen settings, then spawns Stryker with stdout piped and stdin/stderr inherited. It forwards every stdout chunk unchanged and counts `ran out of memory` occurrences. On exit it mirrors Stryker's exit code.

## Relationships
- `./baseline` — supplies `MUTATION_REPORT_PATH`, which this file uses to locate the Stryker report it reads and rewrites.
- `./overlay` — supplies `overlayReport`, `renderHtml` and the `StrykerReport` type for merging a partial run over the previous report.
- `../fail-script` — `failScript` is the `.catch` handler for `main()`.

## Notes
- CLI flags override environment values. This keeps an explicit `--concurrency` authoritative on runners with no `.env`, such as CI.
- `STRYKER_WORKER_PEAK_MB_ESTIMATE` (2500 MB) is an estimate, not a measurement. It is only used to cap default concurrency by RAM.
- The OOM abort only triggers if the limit is hit within the first 10 minutes. It then sends SIGTERM and exits with code 1, and `keepReportWhole` is skipped.
- The guard exists because this repo has not hit the loop, but that depends on configuration. The abort message points to vitest's `typecheck` option as the first thing to check.
- A sibling wrapper exists in the backend with the same shape but a different scratch root, its own OOM hint and CommonJS `__dirname`.
