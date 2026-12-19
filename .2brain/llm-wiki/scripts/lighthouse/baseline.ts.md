---
source: scripts/lighthouse/baseline.ts
generated_at: 2026-12-19T04:25:25.361079+00:00
model: claude-code:claude-sonnet-5-5
---

# scripts/lighthouse/baseline.ts

## Purpose
Defines the committed Lighthouse timing baseline and the "ratchet" that updates it. A number is recorded only when it improves, a new case is recorded at its first measurement, and raising a number is a manual commit. Nothing here gates a build. Timing is a report, so a fork inherits numbers and not a pass/fail verdict.

## Key elements
- `LIGHTHOUSE_BASELINE_PATH`: `lighthouse-baseline.json`, the path of the committed baseline, relative to the repo root.
- `PROPOSED_BASELINE_PATH`: `reports/lighthouse/lighthouse-baseline.json`, the path where the runner writes the proposed baseline next to its reports.
- `CaseMetrics`: the medians for one case: `lcp`, `fcp`, `tbt`, `si`, `cls` and `performance` (a 0-100 score).
- `BaselineEnvironment`: the machine that took the numbers (`lighthouseVersion`, `chromeVersion`, `benchmarkIndex`).
- `LighthouseBaseline`: the file shape: `generatedAt`, `environment` and `cases`, keyed by case id (`<module>/<name>`).
- `RatchetResult`: `{ baseline, added, improved, dropped }`, used for the printed summary.
- `ratchet(current, measured, environment, declared, generatedAt)`: applies one run to the recorded baseline.
  - It iterates only the declared case ids.
  - It skips declared cases that have no measurement.
  - A case with no previous entry is added as measured.
  - For an existing case, `lcp`, `fcp`, `tbt`, `si` and `cls` are lowered when the new value is smaller, and `performance` is raised when it is higher. Regressions are ignored.
  - Recorded cases that are no longer declared are reported in `dropped` and left out of the new baseline.
  - The result carries the new `environment` and `generatedAt`.
- `readBaseline(file?)`: parses the committed baseline, or returns `undefined` if the file doesn't exist.

## Relationships
This is the shared baseline module for the other `scripts/lighthouse/*` scripts: `evaluate.ts`, `pull-baseline.ts`, `run.ts`, `summary.ts` and `update-baseline.ts`. They are its graph neighbors. The path constants, types, `ratchet` and `readBaseline` are its exports. The file's own comments describe `PROPOSED_BASELINE_PATH` as the runner's output location. The file imports only `node:fs`. `baseline.spec.ts` and `evaluate.spec.ts` are the unit tests listed as neighbors.

## Notes
- The environment is overwritten on every ratchet, so the baseline's environment always describes the latest run. Per the type docs, timings from different machines are not comparable.
- `readBaseline` does not validate the JSON. It casts the parsed result to `LighthouseBaseline`.
- Only the latest improvement per metric is kept. A regression never lowers the recorded numbers.
