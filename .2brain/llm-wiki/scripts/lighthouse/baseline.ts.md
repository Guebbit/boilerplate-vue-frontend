---
source: scripts/lighthouse/baseline.ts
generated_at: 2026-12-15T05:16:13.995092+00:00
model: claude-code:claude-sonnet-5-5
---

# scripts/lighthouse/baseline.ts

## Purpose
Defines the committed Lighthouse timing baseline and the "ratchet" that updates it. A metric is recorded only when it improves, a newly declared case is recorded at its first measurement, and raising a number is meant to be a deliberate human commit. Nothing here gates (per the module doc, D3): timing is a report, not a verdict.

## Key elements
- `LIGHTHOUSE_BASELINE_PATH` – `'lighthouse-baseline.json'`, the path of the committed baseline file, relative to the repo root.
- `PROPOSED_BASELINE_PATH` – `'reports/lighthouse/lighthouse-baseline.json'`, the path where the runner writes the proposed baseline next to its reports.
- `CaseMetrics` – the medians for one case: `lcp`, `fcp`, `tbt`, `si` (ms), `cls` (unitless) and `performance` (score, 0–100).
- `BaselineEnvironment` – the machine that took the numbers: `lighthouseVersion`, `chromeVersion`, `benchmarkIndex`.
- `LighthouseBaseline` – the file shape: `generatedAt`, `environment`, and `cases` keyed by `<module>/<name>`.
- `RatchetResult` – `{ baseline, added, improved, dropped }`, used for the printed summary.
- `ratchet(current, measured, environment, declared, generatedAt)` – applies one run to the recorded baseline:
  - Only declared cases are kept, and a declared case with no measurement is skipped, so it is absent from the result.
  - A case with no prior record is added as measured.
  - For an existing case, `lcp`, `fcp`, `tbt`, `si` and `cls` are lowered when the new value is smaller. `performance` is raised when it is higher. Regressions are ignored.
  - Ids that were in the previous baseline but are no longer declared are reported in `dropped` and left out of the new baseline.
  - `environment` and `generatedAt` are always taken from the current run.
- `readBaseline(file?)` – reads and JSON-parses the baseline. It returns `undefined` if the file doesn't exist and does no validation.

## Relationships
The neighbor files are not shown in this file's content, so only the direction of use is stated here. This module imports nothing from the Lighthouse scripts. It exports the types, paths, `ratchet` and `readBaseline` that the neighbors (`run.ts`, `evaluate.ts`, `summary.ts`, `pull-baseline.ts`, `update-baseline.ts`) would build on. The two specs, `baseline.spec.ts` and `evaluate.spec.ts`, are the unit tests in its neighborhood.

## Notes
- It follows the same rule as `scripts/mutation/baseline.ts`.
- A measured case that is no longer declared is dropped, even if it was measured.
- `ratchet` also skips a declared case with no measurement. That case then does not appear in the new baseline, even if the old baseline had it, and it is not listed in `dropped`.
- The baseline stores the environment, because timings from different machines are not comparable. `ratchet` does not compare environments. It overwrites the stored one with the current run's.
