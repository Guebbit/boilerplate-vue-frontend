---
source: scripts/lighthouse/evaluate.ts
source_sha256: e73839749c7fc6610124eaeb7d80421bd720332f2ddd52010f2d8c0aed2a8a48
context_sha256: 5d80910cc340a619180dc5a4ed534168ecae73e17d3eb98aa850f75c66d85b70
generated_at: 2026-12-24T23:16:37.733296+00:00
model: claude-code:claude-sonnet-5-5
---

# scripts/lighthouse/evaluate.ts

## Purpose
Pure, I/O-free module that turns the Lighthouse reports of every test case into hard failures, report-only warnings and per-metric medians. It encodes decision D3 (`docs/understand/tours.md`): structure and audit failures gate the run, while timing and CLS only produce warning rows.

## Key elements
- `evaluate(input)`: the main entry point. Takes `runs` (`CaseRuns[]`), an optional `baseline`, `siteExceptions` and a `mode`. Returns an `Evaluation` (`failures`, `warnings`, `medians`).
- Types:
  - `AuditResult` and `Report` are the slices of the Lighthouse result this file reads.
  - `CaseRuns` holds a case's `rules` and its `runs`.
  - `Mode` is `'compare' | 'measure'`.
  - `Evaluation` is the return shape.
- Constants:
  - `CLS_LIMIT` is 0.1.
  - `TIMING_HEADROOM` is 1.4.
  - `BENCHMARK_TOLERANCE` is 0.25.
  - `HARD_PERFORMANCE_AUDITS` is `viewport-insight`, `font-display-insight` and `unsized-images`.
  - `REPORT_ONLY_AUDITS` lists the audits that only report.
- `median(values)`: middle value, or the mean of the two middle values.
- `passed(report, id)`: true if the audit is missing, has a display mode of `notApplicable`, `manual` or `informative`, or scores at least 0.9.
- `mediansOf(runs)`: medians of LCP, FCP, TBT, Speed Index, CLS and the performance score (×100).
- `foreignRequests(report)`: URLs from the `network-requests` audit whose host is not in `LOOPBACK_HOSTS`. `data:`, `blob:`, `about:` and `chrome:` URLs are ignored.
- Internal helpers:
  - `structuralFailures` flags runtime errors, a failed `http-status-code`, ending on `/login`, and foreign requests.
  - `auditFailures` fails hard audits that fail in most runs, and also flags stale exceptions.
  - `shiftWarning`, `timingWarnings`, `benchmarkWarning` and `insightWarnings` produce the warnings.
  - `hardAudits` picks which audits gate.

## Relationships
- Imports `LOOPBACK_HOSTS` from `./chrome` to decide which request hosts count as local.
- Imports the types `LighthouseBaseline`, `CaseMetrics` and `BaselineEnvironment` from `./baseline`. Baseline medians and the benchmark index are compared against the current run.
- Imports the `CaseRules` type from `tests/support/lighthouse/case`, which defines per-case rules (`name`, `seo`, `exceptions`).
- The inputs (`Report`, `CaseRuns`) match what the sibling Lighthouse scripts collect and run, and the `Evaluation` is what they report on. This file does no I/O itself.

## Notes
- **Hard audits.** The gating set is every weighted audit in the first run's `best-practices` category, plus `seo` when `rules.seo === true`, plus `HARD_PERFORMANCE_AUDITS`. The weighted lists are read from the report itself rather than hardcoded.
- **Majority rule.** An audit counts as failed only if it fails in more than half of a case's runs.
- **Stale exceptions.** Case exceptions that pass in every run fail the run. Site-wide exceptions that never fail in any case also fail it, but only when there is at least one case.
- **CLS is warning-only.** The doc comments say a hard CLS gate flaps with load timing, so it stays a warning until a baseline from the pinned CI image shows it is stable.
- **Timing warnings.** A metric warns when it exceeds baseline × 1.4. Performance warns when it falls below baseline ÷ 1.4. A case with no baseline gets a "no baseline for this case" warning. A benchmark index differing from the baseline's by more than 25% warns that timings are not comparable.
- **`Mode`.** It is documented as `compare` failing on hard findings and `measure` turning every failure into a warning. The visible part of `evaluate` does not show that handling.
