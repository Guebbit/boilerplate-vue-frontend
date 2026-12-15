---
source: src/modules/account/tests/two-factor-off.spec.ts
source_sha256: 41cc39e4a6afd95acca5311ea8013f64c8496216f144e68f38160bc649552b79
context_sha256: 4e5e9dbe61985bbcba1f1d21fa9e3f83011cd91e7b74c38d790cc7e6d059abe2
generated_at: 2026-12-14T10:31:02.516792+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/account/tests/two-factor-off.spec.ts

## Purpose
Vitest unit test for `isTwoFactorOff`, the predicate that identifies the refusal that switches the two-factor app and emailed codes off. It checks that the predicate matches only that refusal's own error code.

## Key elements
- `describe('isTwoFactorOff')` contains a single test, "is true for the stop's own code only".
- The test asserts three cases:
  - A 422 problem with code `TWO_FACTOR_FACTORS_OFF` returns `true`.
  - A 422 problem with code `VALIDATION` returns `false`.
  - `undefined` returns `false`.

## Relationships
- Imports `isTwoFactorOff` from `src/modules/account/two-factor-off.ts`, the unit under test.
- Imports the `aProblem(status, errors)` fixture builder from `tests/support/unit/fixtures.ts`. The test uses it to build problem objects with a status and a list of `{ code, message }` entries.

## Notes
- Both problem inputs use status 422, so the test shows that the code, not the status, decides the result. It does not exercise other statuses.
- The source imports use explicit `.ts` extensions.
