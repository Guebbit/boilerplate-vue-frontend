---
source: scripts/lighthouse/run.ts
source_sha256: f04e6baad3d5634e797c964a370508d3b705b7061d3b262f2a1171afa279f70e
context_sha256: 6f4891012c2b3caadea8df7a417a6f247a2e29fca63717cc8ae64f80d394086e
generated_at: 2026-12-15T05:16:39.102309+00:00
model: claude-code:claude-sonnet-5-5
---

# scripts/lighthouse/run.ts

## Purpose
Entry-point script (`tsx`) that runs the Lighthouse audit over every case, which `npm run test:lighthouse` invokes. The npm script builds the project and starts both servers first. The script collects the measurements, evaluates them against a baseline, writes reports and a summary, and sets the process exit code. It is configured through environment variables, not flags, because the npm script hands its arguments to `start-server-and-test`.

## Key elements
- **Env knobs**
  - `LIGHTHOUSE_RUNS` sets the runs per case. The default is 3, and the nightly job uses 5.
  - `LIGHTHOUSE_MODE` is `compare` (the default) or `measure`. In `measure` mode every failure is a warning, and the baseline is written.
  - The script loads `.env` with `process.loadEnvFile()` and ignores a missing file.
- `REPORT_DIR` is `reports/lighthouse` and is gitignored.
- `discoverCases()` globs `src/modules/*/tests/lighthouse.ts` and loads each module's exported `lighthouseCases`. It appends the site-level `siteCases`. Deleting a module therefore removes its cases.
- `readdirSyncSafe()` is a `readdirSync` that returns `[]` for a missing folder.
- `readScenario()` fetches `${backendOrigin()}/__test/scenario` from the demo backend to get the seeded `ScenarioDescription`. It throws a descriptive error if the backend doesn't answer.
- `writeReports()` writes each run's LHR as a numbered JSON file under `reports/lighthouse/<case>/`. It also writes the HTML of the run closest to the median to `reports/lighthouse/<name with / → ->.html`.
- `collectAll()` measures the cases one after another with `collectCase`. It returns the `CaseRuns` results and every `MeasuredRun`.
- **Main pipeline**
  1. Discover cases, read the scenario and start the analytics sink, all in parallel.
  2. Launch the audit browser.
  3. Collect all cases.
  4. Read the baseline and call `evaluate({ runs, baseline, siteExceptions, mode })`.
  5. Write `PROPOSED_BASELINE_PATH`. It holds `generatedAt`, the environment (Lighthouse version, Chrome user agent, benchmark index taken from the first run) and `evaluation.medians`.
  6. Write a Markdown summary and a JSON copy of the evaluation into the report folder, and print the summary.
  7. Close the browser and then the sink in `finally` blocks.

## Relationships
- `tests/lighthouse/site` supplies `siteCases` and `SITE_EXCEPTIONS`.
- `tests/support/lighthouse/case` defines the `LighthouseCase` type.
- `tests/support/scenario-description` defines the `ScenarioDescription` type.
- `scripts/e2e/ports` supplies `backendOrigin()`.
- `./analytics-sink` supplies `startAnalyticsSink()`, which returns a sink with `close()`.
- `./baseline` supplies `readBaseline`, `LIGHTHOUSE_BASELINE_PATH` and `PROPOSED_BASELINE_PATH`.
- `./chrome` supplies `launchAuditBrowser` and the `AuditBrowser` type.
- `./collect` supplies `collectCase` and the `MeasuredRun` type.
- `./evaluate` supplies `evaluate`, `closestToMedian` and the `CaseRuns` and `Mode` types.
- `./summary` supplies `renderSummary`.
- `src/infrastructure/utils/logger.ts` is a graph neighbor, but this file doesn't import it. Output goes straight to the console.

## Notes
- **Exit codes**
  - `0`: fine.
  - `1`: `evaluation.failures` is non-empty.
  - `2`: any thrown error, such as no backend, no reports or the sink port being taken. The script logs it as `[lighthouse] <message>`.
- The proposed baseline is written on every run. Only the console output mentions the baseline it was compared against.
- Cases run sequentially, not in parallel, so measurements don't interfere with each other.
- The file's header comment points to a Lighthouse build doc for more background.
