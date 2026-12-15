---
source: tests/support/unit/fixtures.ts
generated_at: 2026-12-14T12:04:24.297958+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/support/unit/fixtures.ts

## Purpose
Provides a typed factory for the one contract shape the shell's own specs build: the problem details (RFC 9457) that a failed call rejects with. It is typed against the generated `Problem`, so a member the contract adds or requires becomes a compile error here instead of unnoticed drift.

## Key elements
- `aProblem(status, errors, detail?)` is the only export. It returns a `Problem` with:
  - `type: 'about:blank'`.
  - `title` from `CURRENT_TITLES`, then Node's `STATUS_CODES`, then `'Error'`.
  - `status`.
  - `detail`, which defaults to the first error's `message`, or `''` if there are no errors.
  - `errors`.
- `ProblemItem` (internal type) is `ErrorItem & { field?: string }`. `field` is the key that `onResponseReject` lifts for forms.
- `CURRENT_TITLES` (internal) maps 413 to `Content Too Large` and 422 to `Unprocessable Content`. These are the RFC 9110 names that Node's `STATUS_CODES` still has under older spellings.

## Relationships
- Imports `ErrorItem` and `Problem` from `@types`, and `STATUS_CODES` from `node:http`.
- The listed account module specs (`credential`, `profile-page`, `two-factor-*`, `password-reset-*`, `session-refresh`, and others) are its consumers. They use it to build rejection values for failed calls.
- Module-owned entity fixtures (`anAccount`, `aUser`, `aTask`, …) are not in this file. They live in sibling `fixtures-<module>.ts` files, which parse what they build through the generated response schema. Each carries a `requires-module` header, so stripping a module removes its fixture too.

## Notes
- `Problem` has no response schema in the generated contract schemas (`schemas.zod.ts`). This fixture is therefore typed on the generated type but is not parsed through the contract, unlike the module fixtures.
- It is a fork of the paired backend's `tests/support/body-of.ts` and is not kept in step with it.
