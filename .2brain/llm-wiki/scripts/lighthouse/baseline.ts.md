---
source: scripts/lighthouse/baseline.ts
generated_at: 2026-12-14T09:42:39.360895+00:00
model: claude-code:claude-sonnet-5-5
---

# scripts/lighthouse/baseline.ts

## Purpose
Defines the committed Lighthouse timing baseline and the "ratchet" that updates it. A number is recorded only when it improves, a new case is recorded at its first measurement, and cases no longer declared are dropped. Regressions are ignored, and raising a number is meant to be a person's commit. Nothing here gates (D3): timing is reported, not enforced.

## Key elements
- `LIGHTHOUSE_BASELINE_PATH` – `'lighthouse-baseline.json'`, the committed baseline location (relative to the repo root).
- `PROPOSED_BASELINE_PATH` – `'reports/lighthouse/lighthouse-baseline.json'`, where the runner writes the proposed baseline next to its reports.
- `CaseMetrics` – per-case medians: `lcp`, `fcp`, `tbt`, `si`, `cls`, `performance` (0–100).
- `BaselineEnvironment` – `lighthouseVersion`, `chromeVersion`, `benchmarkIndex`, identifying the machine that took the numbers.
- `LighthouseBaseline` – the file shape: `generatedAt`, `environment`, and `cases` keyed by `<module>/<name>`.
- `RatchetResult` – `{ baseline, added, improved, dropped }`, used for the printed summary.
- `ratchet(current, measured, environment, declared, generatedAt)` – builds the next baseline:
  - Iterates only over `declared` ids that have a measurement.
  - A case with no previous entry is added as measured.
  - For existing cases, `lcp`, `fcp`, `tbt`, `si` and `cls` are lowered when the new value is smaller. `performance` is raised when the new value is larger. Each change is listed in `improved` as `case.metric`.
  - Ids in the previous baseline that are not in `declared` go into `dropped` and are omitted from the new baseline.
  - `environment` and `generatedAt` always come from the new run.
- `readBaseline(file?)` – reads and parses the baseline JSON, returning `undefined` if the file does not exist. It does no validation.

## Relationships
The neighbor files' contents were not provided, and this file imports only `node:fs`. The source states no relationships beyond the following:
- Its path constants and the `PROPOSED_BASELINE_PATH` comment (the runner writes the proposed baseline) imply use by the runner and the baseline pull/update scripts (`run.ts`, `pull-baseline.ts`, `update-baseline.ts`). The code does not confirm this.
- `ratchet` returns a `RatchetResult` meant for a printed summary, which suggests use by `summary.ts`. This is not confirmed by the code.
- `baseline.spec.ts` presumably tests it.

## Notes
- A case that is declared but not measured in a run is left out of the new baseline, even if it was recorded before. It is not listed in `dropped` either, because `dropped` only covers ids that are no longer declared.
- A regression never changes the recorded value. The recorded number only ever improves.
- The `environment` is overwritten on every run, but the per-case numbers are kept from earlier runs. Baselines from different machines are therefore mixed, even though the environment type notes that timings from different machines are not comparable.
