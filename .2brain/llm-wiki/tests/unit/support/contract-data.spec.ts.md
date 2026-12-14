---
source: tests/unit/support/contract-data.spec.ts
source_sha256: 8672ff0d95febb74f4128f90863e4ebf4e8ffd75b99d61d8eafccf0a78bd364e
context_sha256: 82f4ea1aa49a27de30b2d81f744d898993acfb347053778506a1dc32ce2f68fc
generated_at: 2026-12-14T09:25:29.723248+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/support/contract-data.spec.ts

## Purpose
Vitest unit spec for the Zod-driven payload generator in `tests/support/unit/contract-data.ts`. It pins the generator's behavior against small schemas defined inside this file, so a failure points at the generator rather than at a real contract change.

## Key elements
- `SAMPLE_COUNT` (200): number of random draws, chosen so a 4-way random pick almost certainly hits every email shape.
- `body`: a `z.strictObject` fixture with a bounded string (`name`, 3–8 chars), a bounded number (`count`, 1–5), an enum (`kind`), a defaulted boolean (`active`) and an optional string (`note`).
- `describe('validPayload')`:
  - Every generated payload from `body` passes `body.safeParse` across 200 runs.
  - For `z.email()`, generated addresses include a plus-tag, a long TLD (8+ letters) and a multi-level subdomain.
  - A `z.string().regex(...)` pattern with no known-good sample makes `validPayload` throw `'no sample value for pattern'` instead of emitting an illegal value.
- `describe('invalidPayloads')`:
  - Returns a non-empty list of `{ field, violation, payload }` cases. Each breaks one field, and the schema rejects every payload.
  - `'missing required field'` is reported only for `count`, `kind` and `name`. Optional (`note`) and defaulted (`active`) fields are not reported as missing.
  - For a `z.union`, cases are generated branch by branch, covering fields `a` and `b`.

## Relationships
Imports `validPayload` and `invalidPayloads` from `tests/support/unit/contract-data.ts`, the only module under test. The spec uses `vitest` and `zod` and no other project code.

## Notes
- The email-shape test is probabilistic: it relies on 200 draws to hit each shape.
- `validPayload` takes an optional type parameter (e.g. `validPayload<{ email: string }>`) for typed access to the result.
