---
source: scripts/lighthouse/summary.ts
source_sha256: d0b8bef3f22ad855ba6b9b7a477298c04a00b83c5b64caa2197433f40ab5ea7e
context_sha256: 932f516dcf07c470c00817b44087473ae5f4d538f37b62025c7c026ab75c11ae
generated_at: 2026-12-14T09:44:07.068763+00:00
model: claude-code:claude-sonnet-5-5
---

# scripts/lighthouse/summary.ts

## Purpose
Builds the human-readable Markdown summary of a Lighthouse evaluation: one table per run, with the hard-set verdict and any failures and warnings. The output is meant for the terminal, the report folder and the nightly's step summary. The module is pure (string in, string out, no I/O).

## Key elements
- `renderSummary(evaluation, baseline)`: the only export. Returns a Markdown string with:
  - a `## Lighthouse` heading;
  - a "Hard set: **green**/**red**" line, where green means `evaluation.failures` is empty;
  - a table with columns case, LCP, FCP, TBT, SI, CLS and score, with one row per entry in `evaluation.medians`;
  - optional `### Failures` and `### Warnings` bullet lists, emitted only when non-empty.
- `row(id, now, baseline)` (internal): formats one table row. When the baseline has an entry for the case, each timing cell reads `median / budget`, where budget = baseline value × `TIMING_HEADROOM`. Otherwise the cell shows just the median. Timings print with 0 decimals, CLS with 3, and score with 0.
- `TIMING` (internal): fixes the timing column order as lcp, fcp, tbt, si.

## Relationships
- `./evaluate`: provides the `Evaluation` type (`medians`, `failures`, `warnings`) and `TIMING_HEADROOM`. The headroom is used for the budget cells and printed in the header line.
- `./baseline`: provides the `CaseMetrics` and `LighthouseBaseline` types, which type the per-case metrics and the committed baseline passed in.
- The other listed neighbors (`run.ts`, `check-clean.ts`, `store.ts`, `action-table.ts`) are not referenced in this file.

## Notes
- The header states that timing only warns. Only the hard set determines the green/red verdict, which is based solely on `failures`.
- Only the Lighthouse median metrics are shown, and the budget is derived from the baseline at render time rather than stored.
