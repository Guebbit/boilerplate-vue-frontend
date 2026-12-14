---
source: tests/unit/scripts/lighthouse/evaluate.spec.ts
source_sha256: c00429047d24194244c1201de1fb63881ac6f91bfaa3834306f19fe453600bdc
context_sha256: 7057e7df0b0dbeac2342e310898ee094ecbbe441a59246ea9302e169d948c6fa
generated_at: 2026-12-14T09:23:13.092840+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/scripts/lighthouse/evaluate.spec.ts

## Purpose
Vitest unit tests for `scripts/lighthouse/evaluate.ts`. They pin down which Lighthouse findings fail an audit run, which only warn, and how medians are computed. Tests build synthetic Lighthouse reports rather than running Lighthouse.

## Key elements
- **`report(overrides)`**: builds a trimmed `Report` that passes every audit. It accepts overrides for audits, LCP, CLS, final URL, network requests, benchmark index and `runtimeError`. The default includes best-practices and SEO category refs, including one weight-0 audit.
- **`caseOf(rules, ...runs)`**: builds a `CaseRuns` from case rules and runs.
- **`run(runs, options)`**: wraps `evaluate`. It defaults to `compare` mode, no baseline and no site exceptions.
- **`atCls(cls)`**: evaluates a case whose three runs share one CLS value.
- **`PASS` / `FAIL`**: fixed `AuditResult` constants.

Test groups:
- **`median`**: odd counts return the middle value. Even counts average the two middle values.
- **hard set**: covers what produces `failures`:
  - A weighted best-practices audit fails, and a weight-0 one is ignored.
  - A failing named performance audit (`unsized-images`) fails.
  - SEO audits are asserted only on cases marked `seo`.
  - A failure counts only when it hits more than half of the runs.
  - Ending on the login URL, a runtime error, or a failing `http-status-code` each fail.
- **nothing leaves the machine**: a request to an outside host fails, even a blocked one. Loopback hosts (`127.0.0.1`, `[::1]`) and `data:` URLs are allowed.
- **exceptions**: a case exception excuses a failing audit. A case exception that passed in every run is reported as stale. A site-wide exception excuses the audit everywhere, and is reported as stale once it passes in every case.
- **timing only warns**: covers what produces `warnings`:
  - LCP above baseline × 1.4 warns and never fails. Exactly 1400 ms against a 1000 ms baseline stays quiet.
  - A case with no baseline gets a "no baseline" warning.
  - A benchmark index that moved by more than a quarter warns that timings are not comparable.
  - Median CLS above 0.1 warns (0.11 warns, 0.1 is quiet) and never fails.
  - `measure` mode turns failures into warnings.
  - A report-only insight such as `unused-javascript` warns without failing.
- **`closestToMedian`**: returns the index of the run nearest the median LCP.

## Relationships
- Imports `evaluate`, `median`, `closestToMedian` and the types `AuditResult`, `CaseRuns` and `Report` from `scripts/lighthouse/evaluate.ts`, which it tests.
- Imports the `LighthouseBaseline` type from `scripts/lighthouse/baseline.ts` to build the baseline fixture. That fixture has `generatedAt`, `environment` and per-case `lcp`, `fcp`, `tbt`, `si`, `cls` and `performance`.

## Notes
- Failure and warning messages are asserted as exact strings, for example `x/y: is-on-https failed` and `site: stale exception robots-txt, it passed in every case`.
- Fixtures use `http://localhost:8085/en` as the default final URL.
