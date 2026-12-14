---
source: scripts/lighthouse/summary.ts
source_sha256: d0b8bef3f22ad855ba6b9b7a477298c04a00b83c5b64caa2197433f40ab5ea7e
context_sha256: c3ae600039fc83c308464e85c75b2651a7779a12f2a837fb079b846b0acfb7e0
generated_at: 2026-12-14T07:56:24.446988+00:00
model: claude-code:claude-sonnet-5-5
---

# scripts/lighthouse/summary.ts

## Purpose
Renders the human-readable summary of a Lighthouse evaluation as a Markdown table. The output is used in the terminal, the report folder, and the nightly's step summary. The module is pure: it takes data in and returns a string.

## Key elements
- `renderSummary(evaluation, baseline)`: the only export. It returns the Markdown string.
  - It starts with a `## Lighthouse` heading and a line saying whether the hard set is green (no `evaluation.failures`) or red.
  - It then prints a table with the columns case, LCP, FCP, TBT, SI, CLS and score, with one row per entry in `evaluation.medians`.
  - It appends `### Failures` and `### Warnings` bullet lists only when those lists are non-empty.
- `row(id, now, baseline)` (internal): formats one table row.
  - If the baseline has the case, each timing cell reads `median / budget`. The budget is the baseline value × `TIMING_HEADROOM`.
  - If there is no baseline for the case, the cell shows just the median.
  - Timings are rounded to whole numbers, CLS is printed to 3 decimals, and the performance score is rounded to a whole number.
- `TIMING` (internal): the timing metrics in print order: `lcp`, `fcp`, `tbt`, `si`.

## Relationships
- `./evaluate`: provides the `Evaluation` type (`medians`, `failures`, `warnings`) and the `TIMING_HEADROOM` constant used to compute budgets.
- `./baseline`: provides the `CaseMetrics` and `LighthouseBaseline` types, which describe the per-case metrics and the committed baseline passed into `renderSummary`.

## Notes
- The header text says timing "only warns". Only the hard set (failures) decides green or red in the summary.
- A case missing from the baseline silently falls back to showing the median alone.
