---
source: src/modules/account/tests/schemas.spec.ts
source_sha256: a176c41224bf923b02bb191c7194995e29e783e16bc499246b50c6b4a0007852
context_sha256: 84a29143c4d41374fb48954b77878ef22f16add7e0ea0f8bda70e51d97fe54f7
generated_at: 2026-12-14T10:29:06.101186+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/account/tests/schemas.spec.ts

## Purpose
Vitest spec that checks the password field schema used by the account module's login form. It confirms the schema's length limits match the API contract exactly at the boundaries. The bounds are imported from `@api/schemas` rather than hardcoded, so a contract change updates the tests along with the form.

## Key elements
- `describe('loginPasswordSchema')` — the only suite, with a single test.
- `it('enforces the login operation bounds at their exact boundaries')` — runs `safeParse` on `'a'`-repeated strings of four lengths:
  - `loginBodyPasswordMin` passes.
  - `loginBodyPasswordMin - 1` fails.
  - `loginBodyPasswordMax` passes.
  - `loginBodyPasswordMax + 1` fails.

## Relationships
- Tests `loginPasswordSchema`, imported from `../schemas` (`src/modules/account/schemas.ts`).
- Imports `loginBodyPasswordMin` and `loginBodyPasswordMax` from `@api/schemas`. These are the source of truth for the expected bounds.

## Notes
- Only the boundary lengths are tested. Content rules, if the schema has any, are not covered.
- Because the bounds come from `@api/schemas`, the test fails if the form schema and the API contract diverge.
