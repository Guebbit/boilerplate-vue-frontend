---
source: tests/unit/support/contract-data.spec.ts
source_sha256: 8672ff0d95febb74f4128f90863e4ebf4e8ffd75b99d61d8eafccf0a78bd364e
context_sha256: 82f4ea1aa49a27de30b2d81f744d898993acfb347053778506a1dc32ce2f68fc
generated_at: 2026-12-14T12:41:36.411375+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/support/contract-data.spec.ts

## Purpose
Unit tests for the Zod-driven payload generator in `tests/support/unit/contract-data.ts`. The tests use small schemas defined in this file, not real API contracts. A failure therefore points at the generator, not at a contract change.

## Key elements
- `SAMPLE_COUNT` (200): the number of draws per randomized check. It is large enough that a 4-way random pick almost certainly hits every email shape.
- `body`: a strict-object fixture with a bounded string (`name`, 3–8 chars), a bounded number (`count`, 1–5), an enum (`kind`), a defaulted boolean (`active`) and an optional string (`note`).
- `validPayload` tests:
  - Every generated payload passes `body.safeParse`, across 200 runs.
  - Over 200 draws of `z.email()`, the generator produces a plus-tag address, a long-TLD address (8 or more letters) and a subdomain address.
  - A regex-constrained string with no known-good sample (`/^zz-\d{3}$/`) makes it throw `no sample value for pattern`, so it never emits an illegal value.
- `invalidPayloads` tests:
  - Each returned case (`{ field, violation, payload }`) breaks one field, and the schema rejects every payload.
  - The `'missing required field'` violation is reported only for `count`, `kind` and `name`. Optional and defaulted fields (`note`, `active`) are excluded.
  - For a union, cases are generated per branch. Fields `a` and `b` both appear.

## Relationships
Imports `validPayload` and `invalidPayloads` from `tests/support/unit/contract-data.ts`, the only module under test. It uses only `vitest` and `zod` besides that.

## Notes
- The email-shape test is statistical, not deterministic. It relies on `SAMPLE_COUNT` being high enough to cover all shapes.
- `validPayload` is called with a generic type argument (`validPayload<{ email: string }>`) to read `.email`.
