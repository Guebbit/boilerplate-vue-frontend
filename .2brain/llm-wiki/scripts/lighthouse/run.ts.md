---
source: scripts/lighthouse/run.ts
generated_at: 2026-12-14T07:56:04.875536+00:00
model: claude-code:claude-sonnet-5-5
---

# scripts/lighthouse/run.ts

## Purpose
Entry point (`tsx` script) for the Lighthouse audit, run via `npm run test:lighthouse`. It discovers every audit case, measures each one several times in a headless browser against the demo backend, evaluates the results against a stored baseline, writes reports and a summary, and sets the process exit code. The build and both servers are started by the npm script (`start-server-and-test`), not by this file.

## Key elements
- **Env knobs**: `LIGHTHOUSE_RUNS` (runs per case, default 3) and `LIGHTHOUSE_MODE` (`compare` by default, or `measure`). `process.loadEnvFile()` loads `.env` if present; a missing file is ignored.
- **`REPORT_DIR`**: `reports/lighthouse` (gitignored).
- **`discoverCases()`**: dynamically imports `src/modules/<name>/tests/lighthouse.ts` for each module that has one, reads its `lighthouseCases` export, and appends the site-wide `siteCases`.
- **`readdirSyncSafe()`**: `readdirSync` that returns `[]` for a missing folder.
- **`readScenario()`**: fetches `${backendOrigin()}/__test/scenario` to get the `ScenarioDescription` the backend seeded; throws a descriptive error if the backend doesn't answer.
- **`writeReports()`**: writes each run's Lighthouse result as a numbered JSON file (`run-1.json`, `run-2.json`, …) under `reports/lighthouse/<case>/`, plus an HTML report of the run closest to the median at `reports/lighthouse/<case-with-slashes-replaced>.html`.
- **`collectAll()`**: measures cases sequentially via `collectCase`, writes their reports, and returns the `CaseRuns[]` and every `MeasuredRun`.
- **Main chain**: discovers cases, reads the scenario and starts the analytics sink in parallel, then launches the browser and collects. It then runs `evaluate`, writes the proposed baseline plus a Markdown and a JSON summary into `REPORT_DIR`, and prints the summary. The browser and sink are closed in `finally` blocks.

## Relationships
- `tests/lighthouse/site.ts`: supplies `siteCases` and `SITE_EXCEPTIONS` (passed to `evaluate`).
- `tests/support/lighthouse/case.ts`: `LighthouseCase` type. Each case is also passed to `evaluate` as `rules`.
- `tests/support/scenario-description.ts`: `ScenarioDescription` type for the backend's seeded data.
- `scripts/e2e/ports.ts`: `backendOrigin()` gives the demo backend URL.
- `scripts/lighthouse/analytics-sink.ts`: `startAnalyticsSink()` runs for the duration of the audit and is closed afterwards.
- `scripts/lighthouse/chrome.ts`: `launchAuditBrowser()` / `AuditBrowser`.
- `scripts/lighthouse/collect.ts`: `collectCase()` and the `MeasuredRun` type.
- `scripts/lighthouse/evaluate.ts`: `evaluate()`, `closestToMedian()`, and the `CaseRuns` and `Mode` types.
- `scripts/lighthouse/baseline.ts`: `readBaseline()`, `LIGHTHOUSE_BASELINE_PATH`, `PROPOSED_BASELINE_PATH`.
- `scripts/lighthouse/summary.ts`: `renderSummary()` builds the Markdown summary.
- `src/infrastructure/utils/logger.ts`: listed as a graph neighbor, but not used by this file. It logs with `console` directly.

## Notes
- Exit codes: `0` is fine, `1` means evaluation produced failures, `2` means a thrown error (no backend, no reports, sink port taken). Errors are printed as `[lighthouse] <message>`.
- In `measure` mode, the header says every failure is a warning and the baseline is written. The code always writes a proposed baseline to `PROPOSED_BASELINE_PATH` (`generatedAt`, Lighthouse and Chrome versions, benchmark index from the first run, and `evaluation.medians`). It does not overwrite `LIGHTHOUSE_BASELINE_PATH` itself.
- `Number(process.env.LIGHTHOUSE_RUNS)` isn't validated, so a non-numeric value yields `NaN`.
- Cases are measured sequentially, not in parallel.
- The file header refers to a Lighthouse build doc under `docs/build/`.
