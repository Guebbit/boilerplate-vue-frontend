---
source: src/modules/users/tests/schemas.spec.ts
source_sha256: 8f4a87366d20df6efa614da98a3ca3efa2fd031a31379b34a6b9a7e167cd2955
context_sha256: 6c3c8b18c7070e01e18dea8542648f343efc951279527b91ea76456bd2c9d9b2
generated_at: 2026-12-14T11:15:10.672036+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/users/tests/schemas.spec.ts

## Purpose
Vitest suite for the user form's validation rules in `src/modules/users/schemas.ts`: email, username and password. Length bounds are imported from `@api/schemas`, so the tests follow the API contract instead of hard-coded numbers. Error message text is covered elsewhere, in `schemas-i18n.spec.ts`. This file tests only the rules.

## Key elements
- `validUser`: a minimal valid payload (`email: 'a@example.com'`, a username of exactly `signupBodyUsernameMin` characters). Tests change one field at a time from this baseline.
- `describe('usersPasswordSchema')`:
  - Boundary tests for the minimum and maximum length, using `signupBodyPasswordMin` and `signupBodyPasswordMax`. The exact bound passes and one past it fails.
  - A parametrized test that all-lowercase, all-digit and passphrase passwords are accepted. It reflects NIST SP 800-63B-4: there are no composition rules, only length.
- `describe('usersSchema')`:
  - A minimal valid user is accepted.
  - Malformed emails are rejected: `not-an-email`, `a@`, `@example.com`, an empty string, and an address containing a space.
  - Boundary test for the username minimum (`signupBodyUsernameMin`).
  - `id`, `imageUrl`, `admin`, `active`, `createdAt` and `updatedAt` each accept both `null` and `undefined`.
  - An empty-string `imageUrl` is rejected, while `null` is accepted.
  - `phone` and `website` reject `null`, and `phone` accepts `undefined`.
  - `email` and `username` are required.
- `describe('usersSchema username bound')`: a username of `createUserBodyUsernameMax + 1` characters is rejected.

## Relationships
- Imports `usersPasswordSchema` and `usersSchema` from `../schemas` (`src/modules/users/schemas.ts`) and calls `safeParse` on them. This is the only schema under test.
- Imports the bound constants `createUserBodyUsernameMax`, `signupBodyPasswordMax`, `signupBodyPasswordMin` and `signupBodyUsernameMin` from `@api/schemas`. A change to the API contract therefore changes what these tests check.

## Notes
- The username minimum and password bounds come from the `signupBody*` constants. The username maximum comes from `createUserBodyUsernameMax`, a different contract schema.
- The tests use `nullish` semantics for the server-populated fields because the API returns `null` for unset values. A schema that accepted only `undefined` would reject its own GET response.
- `phone` and `website` are optional but not nullable, which is intentionally different from the nullish fields.
