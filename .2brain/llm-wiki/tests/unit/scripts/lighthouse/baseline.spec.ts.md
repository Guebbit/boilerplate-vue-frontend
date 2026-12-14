---
source: tests/unit/scripts/lighthouse/baseline.spec.ts
source_sha256: 6959cbbd20691a54b8324cd44c2527bbb3319d86ca80d15bddab41647b136a42
context_sha256: 53b86bc25e7c2f6fe629cc8f91ebf1b39dfe946b16b3f1ca8f459c70be9bb6be
generated_at: 2026-12-14T09:22:55.823282+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/scripts/lighthouse/baseline.spec.ts

## Purpose
Unit tests for the `ratchet` function in `scripts/lighthouse/baseline.ts`. They verify the ratchet rule: a committed Lighthouse baseline can only improve, never regress.

## Key elements
- `environment`: fixed `BaselineEnvironment` fixture (Lighthouse 13.5.0, `Chrome/150`, benchmark index 1000) shared by all baselines.
- `metrics(overrides)`: builds a `CaseMetrics` with defaults (`lcp` 1000, `fcp` 500, `tbt` 100, `si` 800, `cls` 0.05, `performance` 90) and optional overrides.
- `baselineOf(cases)`: wraps a case map into a `LighthouseBaseline` with a fixed `generatedAt` and the shared environment.
- `apply(current, measured)`: calls `ratchet` with the measured case keys as the declared cases and a fixed timestamp (`2026-02-01T00:00:00.000Z`).
- `describe('ratchet')` tests:
  - **Improvement**: better `lcp` and `performance` are stored, and `improved` is `['a/b.lcp', 'a/b.performance']`.
  - **Regression**: worse `lcp`, `cls` and `performance` leave the case equal to the original and `improved` empty.
  - **New case**: it is added at its first measured value and listed in `added`.
  - **Removed case**: a case not in the declared list is listed in `dropped` and removed from `baseline.cases`.
  - **No baseline**: passing `undefined` as the current baseline reports the measured case as `added`.

## Relationships
Imports `ratchet` and the types `BaselineEnvironment`, `CaseMetrics` and `LighthouseBaseline` from `scripts/lighthouse/baseline.ts`. That module is the only code under test. Its result exposes `baseline`, `improved`, `added` and `dropped`.

## Notes
- `ratchet` takes five arguments: the current baseline, the measured cases, the environment, the declared case names, and a timestamp. `apply` always declares exactly the measured cases, so the drop test calls `ratchet` directly.
- Improved metrics are reported as `caseId.metric` strings, such as `a/b.lcp`.
