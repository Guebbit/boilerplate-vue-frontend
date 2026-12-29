---
source: tests/support/unit/fixtures.ts
source_sha256: f14591b9d4c8b128e70f5a36d50b5dd0b5b52fbd24329bb9ab039c4f89fe6b4a
context_sha256: c7b25aaa963375244b33917a933e31f3f0c0479adeb4a8062924ea38719d46bf
generated_at: 2026-12-29T06:19:30.840852+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/support/unit/fixtures.ts

## Purpose
Provides a typed factory for the one contract shape the shell's own specs build: `aProblem`, the problem details (RFC 9457) that a failed HTTP call rejects with. It is typed against the generated `Problem`, so a member the contract adds or requires causes a compile error here instead of silent drift.

## Key elements
- `aProblem(status, errors, detail?)` returns a `Problem`.
  - `status` is the HTTP status the server answered with.
  - `errors` is an array of `ProblemItem`.
  - `detail` defaults to the first error's `message`, or `''` if there are no errors.
  - `type` is always `'about:blank'`.
  - `title` comes from `CURRENT_TITLES`, then Node's `STATUS_CODES`, then `'Error'`.
- `ProblemItem` (internal type) is `ErrorItem & { field?: string }`. `field` is the key that `onResponseReject` lifts for forms.
- `CURRENT_TITLES` (internal) overrides two titles that Node's `STATUS_CODES` still spells the older way: 413 is `Content Too Large` and 422 is `Unprocessable Content`.

## Relationships
- It imports `ErrorItem` and `Problem` types from `@types`, and `STATUS_CODES` from `node:http`.
- The account module specs under `src/modules/account/tests/` (login, password reset, profile, credential, OAuth links, export and others) are its graph neighbors. They use it to build rejection values for failed calls.
- Module-owned entities (`anAccount`, `aUser`, `aTask`, …) live in separate `fixtures-<module>.ts` files beside this one, not here.

## Notes
- `Problem` has no response schema in `contracts/rest.generated/schemas.zod.ts`. Unlike the module fixtures, which parse what they build through the generated response schema, this one is typed but not parsed through the contract.
- The module fixtures each carry a `requires-module` header, so stripping a module removes its fixtures too.
- This is a fork of the paired backend's `tests/support/body-of.ts` and is not kept in step with it.
