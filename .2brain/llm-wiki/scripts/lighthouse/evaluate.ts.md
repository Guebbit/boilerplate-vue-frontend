---
source: scripts/lighthouse/evaluate.ts
source_sha256: e73839749c7fc6610124eaeb7d80421bd720332f2ddd52010f2d8c0aed2a8a48
context_sha256: 1fb74a4b72538703785462d642432dc0562a2107e5f23f85d0543a1552047050
generated_at: 2026-12-14T07:55:33.116233+00:00
model: claude-code:claude-sonnet-5-5
---

# scripts/lighthouse/evaluate.ts

## Purpose
Pure (no I/O) evaluation step for the Lighthouse tooling. It takes the Lighthouse reports of every case and turns them into hard failures, report-only warnings, and per-case median metrics. It encodes decision D3 (`docs/understand/tours.md#what-gates-and-what-reports`): structure and audit results fail the run, while timing and CLS are warnings.

## Key elements
- `evaluate(input)`: main entry. Takes `runs` (`CaseRuns[]`), an optional committed `baseline`, `siteExceptions`, and a `mode`. Returns an `Evaluation` (`failures`, `warnings`, `medians`).
- Types: `AuditResult` and `Report` (the slices of an `lhr` that are read), `CaseRuns` (a case's `rules` plus its runs), `Mode` (`'compare' | 'measure'`), `Evaluation`.
- Constants:
  - `CLS_LIMIT` = 0.1.
  - `TIMING_HEADROOM` = 1.4.
  - `BENCHMARK_TOLERANCE` = 0.25.
  - `HARD_PERFORMANCE_AUDITS` (`viewport-insight`, `font-display-insight`, `unsized-images`).
  - `REPORT_ONLY_AUDITS` (image delivery, unused/legacy JS, render-blocking, bf-cache, total-byte-weight).
- `median(values)`: middle value, or the mean of the two middle ones.
- `passed(report, id)`: true if the audit is missing, `notApplicable`/`manual`/`informative`, or scores at least 0.9.
- `mediansOf(runs)`: median lcp, fcp, tbt, si, cls and performance (score × 100) for one case.
- `foreignRequests(report)`: URLs in `network-requests` whose host is not in `LOOPBACK_HOSTS`. `data:`, `blob:`, `about:` and `chrome:` URLs are ignored.
- Internal helpers:
  - `structuralFailures`: runtime error, failed `http-status-code`, ending on `/login`, and foreign requests.
  - `auditFailures`: hard audits that fail in most runs and have no exception, plus stale per-case exceptions.
  - `hardAudits`: the weighted audits of the first report's `best-practices` category, plus `seo` when `rules.seo === true`, plus `HARD_PERFORMANCE_AUDITS`.
  - `shiftWarning`: median CLS above the limit.
  - `timingWarnings`: lcp/fcp/tbt/si above baseline × headroom, or performance below baseline ÷ headroom. Also warns when a case has no baseline.
  - `benchmarkWarning`: machine benchmark index differs from the baseline's by more than the tolerance.
  - `insightWarnings`: report-only audits that fail in most runs.

## Relationships
- Imports `LOOPBACK_HOSTS` from `./chrome` to decide which request hosts count as local.
- Imports the types `BaselineEnvironment`, `CaseMetrics` and `LighthouseBaseline` from `./baseline`. Timing comparisons are made against that baseline.
- Imports the `CaseRules` type from `tests/support/lighthouse/case`. It supplies each case's `name`, `seo` flag and `exceptions`.
- The sibling Lighthouse scripts (`collect.ts`, `run.ts`, `summary.ts`) are the likely producers and consumers of its `Report`/`Evaluation` shapes. The visible code does not show these interactions.

## Notes
- An audit counts as failed only if it fails in more than half the runs (`failsMostly`).
- Stale exceptions are themselves failures. A per-case exception fails if the audit passed in every run. A site-wide exception fails if no case failed that audit.
- The visible code never uses `mode` in the portion shown, and the doc comment says `measure` turns every failure into a warning. Check the rest of the file for where that is applied.
- CLS is deliberately warning-only. The code says it moves with load timing and a hard gate would flap, so it stays a warning until a baseline from the pinned CI image shows it is stable.
- `hostOf` normalizes the IPv6 loopback to `[::1]`. A URL that can't be parsed counts as foreign.
- A missing numeric audit is read as 0.
