---
source: tests/support/unit/fixtures.ts
source_sha256: f14591b9d4c8b128e70f5a36d50b5dd0b5b52fbd24329bb9ab039c4f89fe6b4a
context_sha256: a0fc791795dbd4e3dbbb491992ee32626a7eb8738d2684616c407aac61bfa7db
generated_at: 2026-12-19T06:31:40.647961+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/support/unit/fixtures.ts

## Purpose
Provides a typed factory for the one contract shape the shell's own specs build: the problem details a failed call rejects with. It is typed against the generated `Problem`, so a member the contract adds or requires becomes a compile error here instead of unnoticed drift.

## Key elements
- `aProblem(status, errors, detail?)` builds an RFC 9457 `Problem` with these fields:
  - `type` is `'about:blank'`.
  - `title` comes from `CURRENT_TITLES`, then Node's `STATUS_CODES`, then `'Error'`.
  - `status` and `errors` are passed through.
  - `detail` defaults to the first error's `message`, or `''` if there are no errors.
- `ProblemItem` (internal type) is an `ErrorItem` with an optional `field`. The `field` is the key `onResponseReject` lifts for forms.
- `CURRENT_TITLES` (internal) overrides two titles to the current RFC 9110 names: 413 is "Content Too Large" and 422 is "Unprocessable Content". Node's `STATUS_CODES` still uses the older spellings.

## Relationships
- The account module specs listed as neighbors (credential, login-antibot, password-reset, profile, session-refresh, two-factor, and others under `src/modules/account/tests/`) depend on this file for building rejection values.
- Module-owned entity fixtures (`anAccount`, `aUser`, `aTask`, …) live in sibling `fixtures-<module>.ts` files. Each one parses what it builds through the generated response schema and carries a `requires-module` header, so stripping a module removes its fixtures too.
- It imports `ErrorItem` and `Problem` from `@types`, and `STATUS_CODES` from `node:http`.

## Notes
- `Problem` has no response schema in the generated contract schemas (`scripts/contracts/generated-file.ts`). This fixture is typed on the generated type but is not parsed through the contract, unlike the module fixtures.
- It is a fork of the backend's `tests/support/stub.ts` and is not kept in step with it.
