---
source: scripts/mutation/run-tests.ts
source_sha256: d299bbe3d75763dd5a5921e28a79f5c512419873d4d4f2805443cf87d1837d17
context_sha256: ac39acb4d826560c5cebfc3644538dfa8806eed2ee49140391825222feecbd85
generated_at: 2026-12-14T09:46:01.310609+00:00
model: claude-code:claude-sonnet-5-5
---

# scripts/mutation/run-tests.ts

## Purpose
Wrapper behind `npm run test:mutation` that launches Stryker (`npx stryker run`) instead of calling it bare. It adds four things a JSON config can't do: machine-specific settings from `.env`, clearing leftover sandboxes, aborting an out-of-memory restart loop early, and keeping the mutation report whole after partial (`--mutate`) runs.

## Key elements
- `REPO_ROOT` / `SANDBOX_ROOT`: the repo root (two levels above the file) and `.stryker-tmp/`, Stryker's per-run project copy.
- `process.loadEnvFile()`: loads `.env` into `process.env`. A missing file is ignored, which is the normal case in CI.
- `positiveInteger`: parses an env value to a positive integer, or returns `undefined`.
- `resolveConcurrency()`: returns `STRYKER_CONCURRENCY` if set. Otherwise it returns `max(1, min(CPUs − 1, (totalRAM − OS_RESERVE_MB) / STRYKER_WORKER_PEAK_MB_ESTIMATE))`.
- `STRYKER_WORKER_PEAK_MB_ESTIMATE` (2500) and `OS_RESERVE_MB` (2048): inputs to the RAM cap. The 2500 figure is an estimate, not a measurement.
- `heapMb` / `childEnvironment`: `STRYKER_WORKER_HEAP_MB` is appended to `NODE_OPTIONS` as `--max-old-space-size`. When unset, Node's default applies.
- `strykerArguments`: `run`, then a computed `--concurrency` (only if the caller didn't pass one), then all passthrough CLI args.
- `partial` / `previous`: detect `--mutate`, `-m` or `--mutate=`. For such runs they snapshot the existing report and its mtime.
- `keepReportWhole()`: if Stryker wrote a new report, merges it over the previous one with `overlayReport`, writes the JSON, and redraws `index.html` with `renderHtml`.
- `OOM_LIMIT` (6) / `OOM_WINDOW_MS` (10 min): the abort thresholds.
- `main()`:
  - Removes `.stryker-tmp`.
  - Logs the chosen concurrency and heap.
  - Spawns Stryker with stdout piped, forwarded unchanged, and scanned for `ran out of memory`.
  - If the limit is hit inside the window, prints a diagnostic and sends SIGTERM.
  - On exit, mirrors Stryker's exit code, or exits 1 after an OOM abort.

## Relationships
- `./baseline`: supplies `MUTATION_REPORT_PATH`, the location of the report that is read, overlaid and rewritten.
- `./overlay`: supplies `overlayReport`, `renderHtml` and the `StrykerReport` type, which implement the partial-run merge.
- `../fail-script`: `failScript` is the rejection handler for `main()`.

## Notes
- An explicit `--concurrency` flag overrides the environment and the computed value. This keeps the CI workflow's `--concurrency 3` authoritative.
- The OOM guard only counts restarts in the first 10 minutes. After that window it never triggers.
- Only stdout is piped. The `ran out of memory` text is counted per chunk, so it is only seen if Stryker prints it to stdout.
- A run aborted for OOM skips `keepReportWhole()`.
- The guard is precautionary. Per the comments, this repo hasn't hit the loop, and the main risk would be enabling vitest's `typecheck` option.
- The backend has a similar but not identical wrapper at the same path. It cleans a different scratch root and has its own OOM hint and CommonJS `__dirname`.
