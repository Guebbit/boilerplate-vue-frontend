---
source: scripts/lighthouse/baseline.ts
generated_at: 2026-12-14T07:54:42.783567+00:00
model: claude-code:claude-sonnet-5-5
---

# scripts/lighthouse/baseline.ts

## Purpose
Defines the Lighthouse timing baseline format and the "ratchet" that updates it: a metric is recorded only when it improves, a new case is recorded at its first measurement, and raising a number is left to a person's commit. Nothing here gates (per the module doc, "D3"): timing is a report, not a verdict. It follows the same rule as `scripts/mutation/baseline.ts`.

## Key elements
- `LIGHTHOUSE_BASELINE_PATH` — the path of the committed baseline file (`lighthouse-baseline.json`), relative to the repo root.
- `PROPOSED_BASELINE_PATH` — the path where the runner writes the proposed baseline next to its reports (`reports/lighthouse/lighthouse-baseline.json`).
- `CaseMetrics` — per-case medians: `lcp`, `fcp`, `tbt`, `si` (ms), `cls` (unitless), `performance` (0-100).
- `BaselineEnvironment` — the machine that took the numbers: `lighthouseVersion`, `chromeVersion`, `benchmarkIndex`.
- `LighthouseBaseline` — the committed file shape: `generatedAt`, `environment`, and `cases` keyed by `<module>/<name>`.
- `RatchetResult` — `{ baseline, added, improved, dropped }`, used for the printed summary.
- `ratchet(current, measured, environment, declared, generatedAt)` — builds the next baseline from one run:
  - Iterates only the `declared` case ids and skips any with no measurement.
  - A case with no previous entry is added as measured.
  - For an existing case, each of `lcp`, `fcp`, `tbt`, `si` and `cls` is replaced if the new value is lower, and `performance` if it is higher. Regressions are ignored.
  - Previous ids that are no longer declared are reported in `dropped` and omitted from the new baseline.
  - `environment` and `generatedAt` are always stamped from the current run.
- `readBaseline(file?)` — reads and parses the baseline JSON, returning `undefined` if the file does not exist. It performs no validation of the parsed contents.

## Relationships
The neighbor files are not visible here, so only the following is confirmed by this file's own content:
- `scripts/lighthouse/run.ts` — the doc comment says "the runner" writes the proposed baseline to `PROPOSED_BASELINE_PATH`.
- `tests/unit/scripts/lighthouse/baseline.spec.ts` — the unit-test counterpart for this module.
- `evaluate.ts`, `summary.ts`, `pull-baseline.ts` and `update-baseline.ts` are in the dependency graph. They are likely consumers of these types, paths and functions, but this file does not show how they use them.

## Notes
- `ratchet` does not touch the committed file; the caller decides what to write.
- Because `environment` is overwritten on every run while metrics only improve, a baseline can mix numbers from different machines. The `BaselineEnvironment` doc notes that timings from different machines are not comparable.
- A case in `measured` but not in `declared` is ignored.
- The module doc points to the "baseline and ratchet" section of the Lighthouse build documentation for design notes.
