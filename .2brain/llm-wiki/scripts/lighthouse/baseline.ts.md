---
source: scripts/lighthouse/baseline.ts
source_sha256: c814fee94b5436cbc4a27fffef6be886d7bb0d854e8e87e79c594e0fad5b4787
context_sha256: 876d6fef69ef8497338c79b12cdaf75041e71e8c6e162491e28f530735083e70
generated_at: 2026-12-24T23:16:20.088080+00:00
model: claude-code:claude-sonnet-5-5
---

# scripts/lighthouse/baseline.ts

## Purpose
Defines the committed Lighthouse timing baseline and the "ratchet" that updates it. A number is recorded only when it improves, a new case is recorded at its first measurement, and raising a number is meant to be a person's commit with a reason. The module states that nothing in it gates (D3): timing is a report, not a verdict. It mirrors the rule in `scripts/mutation/baseline.ts`.

## Key elements
- `LIGHTHOUSE_BASELINE_PATH` is the committed baseline's location relative to the repo root (a JSON file named `lighthouse-baseline.json`).
- `PROPOSED_BASELINE_PATH` is where the runner writes the proposed baseline beside its reports (under `reports/lighthouse/`, also named `lighthouse-baseline.json`).
- `CaseMetrics` holds the medians for one case: `lcp`, `fcp`, `tbt`, `si`, `cls` and `performance` (a 0-100 score).
- `BaselineEnvironment` records `lighthouseVersion`, `chromeVersion` and `benchmarkIndex`. Timings from different machines are not comparable, which is why it is stored.
- `LighthouseBaseline` is the file's shape: `generatedAt`, `environment`, and `cases`, keyed by `<module>/<name>`.
- `RatchetResult` is what `ratchet` returns: the new `baseline` plus the `added`, `improved` and `dropped` lists for the printed summary.
- `ratchet(current, measured, environment, declared, generatedAt)` applies one run to the recorded baseline:
  - It loops over the declared case ids and skips any with no measurement.
  - A case with no previous entry is added as measured.
  - For an existing case, `lcp`, `fcp`, `tbt`, `si` and `cls` are replaced only if the new value is lower. `performance` is replaced only if it is higher. Regressions are ignored.
  - Case ids in the old baseline that are no longer declared are left out of the new one and reported as `dropped`.
  - The new baseline always takes the new `environment` and `generatedAt`.
- `readBaseline(file?)` reads and parses the committed baseline. It returns `undefined` if the file does not exist.

## Relationships
The neighbor files are the surrounding Lighthouse scripts: `run.ts`, `evaluate.ts`, `pull-baseline.ts`, `update-baseline.ts` and `summary.ts`. Their import relationships to this file come from the dependency graph, and this file's source does not show how each one uses it. What the source does show:
- `PROPOSED_BASELINE_PATH` is described as where the runner writes its proposal.
- `ratchet` and `readBaseline` are the logic and I/O that the baseline and evaluation scripts would build on.
- `RatchetResult` is documented as feeding "the printed summary".
- `tests/unit/scripts/lighthouse/baseline.spec.ts` and `evaluate.spec.ts` are the unit tests linked to this module.

## Notes
- The ratchet is one-directional. A regression never changes the baseline, and only a manual commit can raise a number.
- `cls` is unitless and the other timing metrics are in ms.
- `ratchet` is pure and takes `generatedAt` as a parameter, so it does no I/O and reads no clock. Only `readBaseline` touches the filesystem.
- `readBaseline` uses `JSON.parse` with a type cast and does no validation.
- Case ids in `measured` that are not in `declared` are ignored.
- The module's doc comment has a `@see` pointer to the "baseline-and-ratchet" section of a Lighthouse build doc.
