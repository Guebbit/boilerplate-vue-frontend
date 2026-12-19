---
source: scripts/lighthouse/baseline.ts
generated_at: 2026-12-19T06:03:30.518031+00:00
model: claude-code:claude-sonnet-5-5
---

# scripts/lighthouse/baseline.ts

## Purpose
Defines the committed Lighthouse timing baseline and the "ratchet" that updates it. A number is recorded only when it improves, a new case is recorded at its first measurement, and raising a number is a manual commit. Nothing here gates a build: timing is a report, so forks inherit numbers, not a verdict.

## Key elements
- `LIGHTHOUSE_BASELINE_PATH`: `'lighthouse-baseline.json'`, the location of the committed baseline, relative to the repo root.
- `PROPOSED_BASELINE_PATH`: `'reports/lighthouse/lighthouse-baseline.json'`, where the runner writes the proposed baseline next to its reports.
- `CaseMetrics`: the medians for one case: `lcp`, `fcp`, `tbt`, `si`, `cls` and `performance` (a 0-100 score).
- `BaselineEnvironment`: the machine that took the numbers: `lighthouseVersion`, `chromeVersion` and `benchmarkIndex`.
- `LighthouseBaseline`: the file shape: `generatedAt`, `environment`, and `cases` keyed by `<module>/<name>`.
- `RatchetResult`: the return type of `ratchet`: `baseline` plus the `added`, `improved` (as `case.metric`) and `dropped` lists, used for the printed summary.
- `ratchet(current, measured, environment, declared, generatedAt)`: builds the next baseline.
  - It only iterates over `declared` case ids and skips any with no measurement.
  - A case with no previous entry is added as measured.
  - For an existing case, `lcp`, `fcp`, `tbt`, `si` and `cls` are lowered when the new value is smaller. `performance` is raised when it is higher. Regressions are ignored.
  - Ids that were in the previous baseline but are no longer declared are reported as `dropped` and left out of the new baseline.
- `readBaseline(file?)`: parses the baseline JSON. It returns `undefined` if the file doesn't exist.

## Relationships
The neighbor list gives no import edges, and this file imports only `node:fs`. The pull, evaluate, run, summary and update scripts sit next to this file in the dependency graph. Judging by the file's own docs, the runner is what writes the proposed baseline to `PROPOSED_BASELINE_PATH`. `tests/unit/scripts/lighthouse/baseline.spec.ts` is the unit test for this module. The other neighbors are not visible from this file's content.

## Notes
- `environment` and `generatedAt` are always replaced with the current run's values, even when no metric improved. Per-case numbers are never replaced by a worse one.
- `ratchet` returns data only. It does not write files.
- `readBaseline` does not validate the JSON. It casts the parsed result to `LighthouseBaseline` and throws on invalid JSON.
- The `environment` field exists because timings from different machines are not comparable. `ratchet` itself does no environment comparison.
