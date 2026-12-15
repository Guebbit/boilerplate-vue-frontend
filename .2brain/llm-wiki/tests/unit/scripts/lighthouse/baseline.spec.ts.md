---
source: tests/unit/scripts/lighthouse/baseline.spec.ts
source_sha256: 6959cbbd20691a54b8324cd44c2527bbb3319d86ca80d15bddab41647b136a42
context_sha256: 53b86bc25e7c2f6fe629cc8f91ebf1b39dfe946b16b3f1ca8f459c70be9bb6be
generated_at: 2026-12-14T12:39:04.102520+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/scripts/lighthouse/baseline.spec.ts

## Purpose
Unit tests for the `ratchet` function in `scripts/lighthouse/baseline.ts`. They check the "ratchet" rule: the Lighthouse baseline can only improve, never regress.

## Key elements
- **`environment`**: fixed `BaselineEnvironment` fixture (Lighthouse `13.5.0`, `Chrome/150`, benchmark index `1000`) shared by every test.
- **`metrics(overrides)`**: builds a `CaseMetrics` with defaults (`lcp` 1000, `fcp` 500, `tbt` 100, `si` 800, `cls` 0.05, `performance` 90). Any field can be overridden.
- **`baselineOf(cases)`**: wraps a case map into a `LighthouseBaseline` with a fixed `generatedAt` and the shared environment.
- **`apply(current, measured)`**: calls `ratchet` with the measured case keys as the declared cases and a fixed timestamp (`2026-02-01T00:00:00.000Z`).
- **`describe('ratchet')`** tests:
  - *Records an improvement*: better `lcp` and `performance` replace the stored values. `improved` is `['a/b.lcp', 'a/b.performance']`.
  - *Never records a regression*: worse `lcp`, `cls` and `performance` leave the stored metrics unchanged. `improved` is empty.
  - *Adds a new case*: a case missing from the baseline is stored at its first measurement and listed in `added`.
  - *Drops undeclared cases*: a case that isn't in the declared list (the fourth argument to `ratchet`) is removed from the baseline and listed in `dropped`.
  - *Starts from nothing*: with `current` as `undefined`, every measured case is `added`.

## Relationships
Imports `ratchet` and the types `BaselineEnvironment`, `CaseMetrics` and `LighthouseBaseline` from `scripts/lighthouse/baseline.ts`. It is the only consumer visible here, and the tests exercise the real implementation with no mocks.

## Notes
- The `ratchet` call is `ratchet(current, measured, environment, declaredCases, timestamp)`. The result has `baseline`, `improved`, `added` and `dropped`.
- `improved` entries use `caseId.metric` format, for example `a/b.lcp`.
- The tests use `toMatchObject` for improvements and `toEqual` for regressions, so a regression must leave the case exactly unchanged.
