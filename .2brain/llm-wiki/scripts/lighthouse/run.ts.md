---
source: scripts/lighthouse/run.ts
source_sha256: f04e6baad3d5634e797c964a370508d3b705b7061d3b262f2a1171afa279f70e
context_sha256: 6f4891012c2b3caadea8df7a417a6f247a2e29fca63717cc8ae64f80d394086e
generated_at: 2026-12-14T09:43:44.292143+00:00
model: claude-code:claude-sonnet-5-5
---

# scripts/lighthouse/run.ts

## Purpose
Entry-point script for the Lighthouse audit (`npm run test:lighthouse`). It discovers every audit case, measures each one several times in a headless browser against the running demo backend, evaluates the results against a stored baseline, writes reports and a summary, and sets the process exit code. The build and both servers are started by the npm script (via `start-server-and-test`), not by this file.

## Key elements
- **Env knobs** (no CLI flags):
  - `LIGHTHOUSE_RUNS` sets runs per case (default 3).
  - `LIGHTHOUSE_MODE` is `compare` (default) or `measure`. In `measure` mode every failure is a warning and the baseline is written.
- `process.loadEnvFile()`: loads `.env` at startup; a missing file is ignored.
- `REPORT_DIR` (`reports/lighthouse`): output folder for reports.
- `discoverCases()`: globs `src/modules/*/tests/lighthouse.ts`, dynamically imports each file's `lighthouseCases`, and appends the shared `siteCases`.
- `readdirSyncSafe()`: `readdirSync` that returns `[]` for a missing folder.
- `readScenario()`: fetches `${backendOrigin()}/__test/scenario` to get the `ScenarioDescription` the demo backend seeded. It throws a descriptive error if the backend doesn't answer.
- `writeReports()`: per case, writes one JSON file per run (the raw LHR) into a per-case folder under `reports/lighthouse/`. It also writes the HTML report of the run closest to the median as `<name with / → ->.html`.
- `collectAll()`: runs the cases sequentially through `collectCase`, writes each case's reports, and returns the `CaseRuns` results and all measured runs.
- Main chain: discovers cases, reads the scenario and starts the analytics sink in parallel. It then launches the browser, collects, calls `evaluate`, writes `PROPOSED_BASELINE_PATH` plus a Markdown and a JSON summary into the report folder, and prints the summary. The browser and sink are closed in `finally` blocks.

## Relationships
- `tests/lighthouse/site.ts`: supplies `siteCases` and `SITE_EXCEPTIONS` (passed to `evaluate`).
- `tests/support/lighthouse/case.ts`: provides the `LighthouseCase` type.
- `tests/support/scenario-description.ts`: provides the `ScenarioDescription` type.
- `scripts/e2e/ports.ts`: `backendOrigin()` gives the backend URL.
- `analytics-sink.ts`: `startAnalyticsSink()` starts a sink for the run and returns a handle with `close()`.
- `baseline.ts`: `readBaseline`, `LIGHTHOUSE_BASELINE_PATH` and `PROPOSED_BASELINE_PATH`.
- `chrome.ts`: `launchAuditBrowser` and the `AuditBrowser` type.
- `collect.ts`: `collectCase` and the `MeasuredRun` type.
- `evaluate.ts`: `evaluate`, `closestToMedian`, and the `CaseRuns` and `Mode` types.
- `summary.ts`: `renderSummary` produces the Markdown summary.
- `src/infrastructure/utils/logger.ts`: not used by this file, which logs with `console` directly.

## Notes
- Exit codes: 0 means fine, 1 means the evaluation has failures, and 2 means any thrown error. The header comment lists the causes as no backend, no reports, or the sink port taken.
- The proposed baseline is written on every run, not only in `measure` mode. It records the Lighthouse and Chrome versions and the benchmark index from the first run, plus `evaluation.medians`.
- Cases are measured one at a time, not in parallel.
- Because modules are found by glob, deleting a module also removes its Lighthouse cases.
- The header comment points to a Lighthouse build doc for further details.
