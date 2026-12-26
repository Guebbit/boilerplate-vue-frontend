---
source: scripts/lighthouse/baseline.ts
source_sha256: c814fee94b5436cbc4a27fffef6be886d7bb0d854e8e87e79c594e0fad5b4787
context_sha256: 876d6fef69ef8497338c79b12cdaf75041e71e8c6e162491e28f530735083e70
generated_at: 2026-12-24T23:26:45.333887+00:00
model: claude-code:claude-sonnet-5-5
---

# scripts/lighthouse/baseline.ts

## Purpose
Defines the committed Lighthouse timing baseline and the "ratchet" that updates it. A metric is recorded only when it improves, a new case is recorded at its first measurement, and raising a number is a deliberate human commit. Nothing here gates a build (D3): timing is a report, not a verdict. It follows the same rule as `scripts/mutation/baseline.ts`.

## Key elements
- `LIGHTHOUSE_BASELINE_PATH`: the path of the committed baseline file, relative to the repo root (value `'lighthouse-baseline.json'`).
- `PROPOSED_BASELINE_PATH`: the path where the runner writes the proposed baseline next to its reports (value `'reports/lighthouse/lighthouse-baseline.json'`).
- `CaseMetrics`: per-case medians for `lcp`, `fcp`, `tbt`, `si`, `cls` and `performance` (a 0-100 score).
- `BaselineEnvironment`: the machine that took the numbers (`lighthouseVersion`, `chromeVersion`, `benchmarkIndex`).
- `LighthouseBaseline`: the file shape, with `generatedAt`, `environment`, and `cases` keyed by `<module>/<name>`.
- `RatchetResult`: the output of `ratchet`, with the new `baseline` and the `added`, `improved` and `dropped` lists.
- `ratchet(current, measured, environment, declared, generatedAt)`: iterates the declared case ids.
  - It skips ids with no measurement.
  - It records a case with no previous entry as-is and lists it in `added`.
  - For an existing case, it lowers `lcp`, `fcp`, `tbt`, `si` and `cls` when the new value is smaller. It raises `performance` when the new value is larger. Each change is listed in `improved` as `case.metric`.
  - Regressions are ignored.
  - Ids that the previous baseline had but `declared` no longer contains are left out of the result and listed in `dropped`.
  - The result always takes the new `environment` and `generatedAt`.
- `readBaseline(file?)`: reads and parses the baseline, or returns `undefined` if the file doesn't exist. It does no validation of the parsed JSON.

## Relationships
The neighbor files are not shown, so these links are inferred from their names and the exports here.
- `run.ts`, `pull-baseline.ts`, `update-baseline.ts`, `evaluate.ts` and `summary.ts` are in the same directory. They are the likely consumers of these types, paths, `ratchet` and `readBaseline`.
- `tests/unit/scripts/lighthouse/baseline.spec.ts` is the unit test for this file.
- `tests/unit/scripts/lighthouse/evaluate.spec.ts` is linked to this file through the dependency graph.

## Notes
- Because only improvements are kept, the baseline can only get better unless someone edits it by hand.
- Timings from different machines are not comparable. The environment is stored for that reason, but `ratchet` just overwrites it with the current run's environment and does not compare it to the previous one.
- A case that is declared but not measured is omitted from the new baseline. It is not listed in `dropped`, because it is still declared.
