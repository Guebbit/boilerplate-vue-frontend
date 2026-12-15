---
source: scripts/lighthouse/evaluate.ts
source_sha256: e73839749c7fc6610124eaeb7d80421bd720332f2ddd52010f2d8c0aed2a8a48
context_sha256: b1c0314a716f4ef7b368e996ebb86e8ae35377b648ee5503a1c6d8de36a21def
generated_at: 2026-12-14T09:43:14.919904+00:00
model: claude-code:claude-sonnet-5-5
---

# scripts/lighthouse/evaluate.ts

## Purpose
Pure (no I/O) evaluation step of the Lighthouse tooling. It takes the Lighthouse reports of every case and turns them into hard failures, report-only warnings and per-case metric medians. It implements the "what gates and what reports" decision (D3): structure and audit failures fail the run, while timing, CLS and insight audits only warn.

## Key elements
- `evaluate({ runs, baseline, siteExceptions, mode })`: main entry. Returns an `Evaluation` (`failures`, `warnings`, `medians` by case id). Merges site-wide and per-case exceptions, and adds a failure for any site-wide exception that no case failed on ("stale exception").
- Types: `AuditResult`, `Report` (the slice of a Lighthouse `lhr` that is read), `CaseRuns` (a case's `rules` plus its `runs`), `Evaluation`, and `Mode` (`'compare' | 'measure'`).
- `median`, `passed`, `mediansOf`: helpers. `passed` treats missing audits and `notApplicable`/`manual`/`informative` modes as passing, and otherwise requires a score of at least 0.9. `mediansOf` produces `lcp`, `fcp`, `tbt`, `si`, `cls` and `performance` (score × 100).
- `foreignRequests(report)`: lists `network-requests` URLs whose host is not in `LOOPBACK_HOSTS`. It ignores `data:`, `blob:`, `about:` and `chrome:` URLs.
- Constants:
  - `CLS_LIMIT` = 0.1
  - `TIMING_HEADROOM` = 1.4
  - `BENCHMARK_TOLERANCE` = 0.25
  - `HARD_PERFORMANCE_AUDITS` = `viewport-insight`, `font-display-insight`, `unsized-images`
  - `REPORT_ONLY_AUDITS` = a list of insight and size audits
- Internal checks:
  - `structuralFailures`: runtime error, failed `http-status-code`, ending on `/login`, or a request leaving the machine.
  - `auditFailures`: audits that fail in more than half the runs and have no exception, plus per-case stale exceptions.
  - `hardAudits`: weighted `best-practices` audits, weighted `seo` audits only when `rules.seo === true`, and the hard performance audits. The weighted lists are read from the first run's report.
  - `shiftWarning`, `timingWarnings`, `benchmarkWarning`, `insightWarnings`: the warning producers.

## Relationships
- Imports `CaseRules` from `tests/support/lighthouse/case`.
- Imports `BaselineEnvironment`, `CaseMetrics` and `LighthouseBaseline` from `./baseline`. These are the committed baseline that timings are compared against.
- Imports `LOOPBACK_HOSTS` from `./chrome` to decide which requests are foreign.
- Its inputs and outputs are shaped for the sibling Lighthouse scripts (`collect.ts`, `run.ts`, `summary.ts`), but the visible part of the file contains no imports from them.

## Notes
- Hard findings are deduplicated per case in `structuralFailures`. Audit failures use a majority rule (more than half the runs), not any-run failure.
- CLS is deliberately a warning, not a gate, because it flaps with load timing. The code notes it should only gate once a baseline from the pinned CI image shows it is stable.
- Timing warnings use a 1.4× headroom over the baseline. The performance score warns when it drops below baseline ÷ 1.4. A case with no baseline entry produces a "no baseline for this case" warning.
- `benchmarkWarning` flags when the median `benchmarkIndex` differs from the baseline's by more than 25%, meaning timings are not comparable.
- `mode` is documented as "`measure` turns every failure into a warning". That conversion is not visible in the shown part of `evaluate`, so check the rest of the file.
