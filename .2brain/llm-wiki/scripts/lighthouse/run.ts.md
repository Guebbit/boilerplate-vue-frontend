---
source: scripts/lighthouse/run.ts
source_sha256: f04e6baad3d5634e797c964a370508d3b705b7061d3b262f2a1171afa279f70e
context_sha256: f33dada22ef29ac6ec6f56d16f50886ba031b7566e1a68b8e351db04b44441e3
generated_at: 2026-12-19T04:26:10.889626+00:00
model: claude-code:claude-sonnet-5-5
---

# scripts/lighthouse/run.ts

## Purpose
Executable entry point (`tsx`) for the Lighthouse audit, run via `npm run test:lighthouse`. It discovers all audit cases, measures each one several times in a headless browser against the running demo backend, evaluates the results against a stored baseline, writes reports and a summary, and sets the process exit code. The build and both servers are started by the npm script, not by this file.

## Key elements
- **Configuration (env, not flags):** `LIGHTHOUSE_RUNS` sets runs per case (default 3). `LIGHTHOUSE_MODE` is `compare` (default) or `measure`. Any value other than `measure` falls back to `compare`.
- **`.env` loading:** `process.loadEnvFile()` runs at startup, and a missing file is ignored.
- **`REPORT_DIR`:** `reports/lighthouse`, which is gitignored.
- **`discoverCases()`:** For each `src/modules/<name>/tests/lighthouse.ts` that exists, it dynamically imports `lighthouseCases`. It appends the shared `siteCases`. Deleting a module therefore removes its cases.
- **`readdirSyncSafe()`:** `readdirSync` that returns `[]` for a missing folder.
- **`readScenario()`:** Fetches `${backendOrigin()}/__test/scenario` to get the `ScenarioDescription` the demo backend seeded. If the backend doesn't answer, it throws a descriptive error.
- **`writeReports()`:** Writes one JSON file per run (the LHR) into `reports/lighthouse/<case>/`. It also writes one HTML report, from the run closest to the median, to `reports/lighthouse/<name with / → ->.html`.
- **`collectAll()`:** Runs the cases one after another with `collectCase`. It writes the reports for each case and returns the `CaseRuns[]` and every `MeasuredRun`.
- **Main pipeline (top-level promise chain):**
  - Discovers cases, reads the scenario and starts the analytics sink in parallel.
  - Launches the browser and collects all cases.
  - Reads the baseline and calls `evaluate({ runs, baseline, siteExceptions: SITE_EXCEPTIONS, mode })`.
  - Writes the proposed baseline to `PROPOSED_BASELINE_PATH`. It contains `generatedAt`, the environment (Lighthouse version, Chrome user agent, benchmark index, taken from the first run) and the evaluation's `medians`.
  - Writes a Markdown summary and a JSON copy of the evaluation into the report folder, and prints the summary and the baseline path.
  - Closes the browser and the sink in `finally` blocks.

## Relationships
- `scripts/e2e/ports.ts`: `backendOrigin()` gives the demo backend URL for the scenario fetch.
- `scripts/lighthouse/analytics-sink.ts`: `startAnalyticsSink()` runs for the whole audit and is closed at the end.
- `scripts/lighthouse/baseline.ts`: provides `readBaseline`, `LIGHTHOUSE_BASELINE_PATH` and `PROPOSED_BASELINE_PATH`.
- `scripts/lighthouse/chrome.ts`: `launchAuditBrowser()` and the `AuditBrowser` type.
- `scripts/lighthouse/collect.ts`: `collectCase()` performs the measurements and returns `MeasuredRun[]`.
- `scripts/lighthouse/evaluate.ts`: `evaluate`, `closestToMedian` and the `CaseRuns` and `Mode` types.
- `scripts/lighthouse/summary.ts`: `renderSummary()` produces the Markdown summary.
- `tests/lighthouse/site.ts`: supplies `siteCases` and `SITE_EXCEPTIONS`.
- `tests/support/lighthouse/case.ts`: the `LighthouseCase` type.
- `tests/support/scenario-description.ts`: the `ScenarioDescription` type.
- `src/infrastructure/utils/logger.ts` and `tests/unit/scripts/mutation/ci/waves.spec.ts` are graph neighbors, but this file shows no direct interaction with them. It logs with `console` directly.

## Notes
- **Exit codes:** 0 means success. 1 means `evaluation.failures` is non-empty. 2 means any thrown error, such as the backend not answering, no reports, or the sink port being taken. The error is printed as `[lighthouse] <message>`.
- **Measure mode:** per the header comment, every failure becomes a warning and the baseline is written. The proposed baseline file is written on every run, in either mode.
- **Sequential runs:** cases are measured one at a time, not in parallel.
- **Docs:** the file header points to a Lighthouse build doc under `docs/build/`.
