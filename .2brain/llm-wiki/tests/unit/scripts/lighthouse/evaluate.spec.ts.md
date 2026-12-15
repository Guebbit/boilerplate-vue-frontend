---
source: tests/unit/scripts/lighthouse/evaluate.spec.ts
source_sha256: c00429047d24194244c1201de1fb63881ac6f91bfaa3834306f19fe453600bdc
context_sha256: 7057e7df0b0dbeac2342e310898ee094ecbbe441a59246ea9302e169d948c6fa
generated_at: 2026-12-14T12:39:22.485591+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/scripts/lighthouse/evaluate.spec.ts

## Purpose
Vitest unit tests for `scripts/lighthouse/evaluate.ts`. They pin down which Lighthouse findings fail an audit run (hard set), which only produce warnings (timing, CLS, report-only insights), and how medians are computed and used to pick a representative run.

## Key elements
- **Fixtures**
  - `PASS` / `FAIL`: binary `AuditResult` constants.
  - `report(overrides)`: builds a trimmed `Report` that passes everything. Overrides cover audits, `lcp`, `cls`, final URL, network `requests`, `benchmark` index and `runtimeError`.
  - `caseOf(rules, ...runs)`: builds a `CaseRuns`.
  - `run(runs, options)`: calls `evaluate` in `compare` mode by default, with no baseline and no site exceptions.
  - `atCls(cls)`: evaluates a case whose three runs all have the given CLS.
- **`median`**: odd counts take the middle value. Even counts average the two middle values.
- **Hard set** (`failures`):
  - A clean page produces no failures.
  - A weighted best-practices audit fails. A weight-0 audit is ignored.
  - Named performance audits (e.g. `unsized-images`) fail.
  - SEO audits are asserted only for cases with `seo: true`.
  - A failure counts only if it hits more than half of the runs.
  - Failures also come from ending on the login URL, a `runtimeError`, or a failing `http-status-code`.
- **Nothing leaves the machine**: a request to an outside host fails, even a blocked one. Loopback hosts (`127.0.0.1`, `[::1]`) and `data:` URLs are allowed.
- **Exceptions**
  - A case-level exception excuses a failing audit.
  - A case exception whose audit passed in every run fails as stale.
  - A site-wide exception excuses the audit everywhere. It fails as stale once it passes in every case.
- **Timing only warns**
  - LCP above baseline × 1.4 warns and never fails. 1400 ms against a 1000 ms baseline is quiet.
  - A case with no baseline gets a warning.
  - A benchmark shift of more than a quarter warns that timings are not comparable.
  - Median CLS above 0.1 warns. Exactly 0.1 does not, and it never fails.
  - In `measure` mode, failures become warnings.
  - Report-only insights such as `unused-javascript` appear as a "(report only)" warning.
- **`closestToMedian`**: returns the index of the run nearest the median LCP.

## Relationships
- Tests `evaluate`, `median`, `closestToMedian` and the types `AuditResult`, `CaseRuns` and `Report` from `scripts/lighthouse/evaluate.ts`.
- Imports the `LighthouseBaseline` type from `scripts/lighthouse/baseline.ts` to build the baseline fixture. The fixture has `generatedAt`, an `environment` and per-case metrics `lcp`, `fcp`, `tbt`, `si`, `cls` and `performance`.

## Notes
- Failure and warning message formats are asserted verbatim, for example `x/y: is-on-https failed` and `site: stale exception robots-txt, it passed in every case`. Changing the wording in `evaluate.ts` breaks these tests.
- The tests use no real Lighthouse runs. Everything comes from synthetic reports.
