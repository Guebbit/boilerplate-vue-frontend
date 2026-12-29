---
source: tests/support/unit/fixtures.ts
source_sha256: f14591b9d4c8b128e70f5a36d50b5dd0b5b52fbd24329bb9ab039c4f89fe6b4a
context_sha256: d5ad4173c7a427d5afb4769eca46a335c8c1121e02d2caf6c08f1c49aae6d3e4
generated_at: 2026-12-29T05:15:36.048944+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/support/unit/fixtures.ts

## Purpose
Provides a typed factory for the one contract shape the shell's own unit specs build: `aProblem`, the RFC 9457 problem details a failed HTTP call rejects with. It is typed against the generated `Problem`, so a member the contract adds or requires becomes a compile error here instead of unnoticed drift. It is a fork of the paired backend's `tests/support/body-of.ts` and is not kept in step with it.

## Key elements
- `aProblem(status, errors, detail?)` builds a `Problem` with these fields:
  - `type` is `'about:blank'`.
  - `title` comes from `CURRENT_TITLES`, then Node's `STATUS_CODES`, then `'Error'`.
  - `status` and `errors` are passed through.
  - `detail` defaults to the first error's `message`, or `''` if there are no errors. A spec can override it.
- `ProblemItem` (internal type) is `ErrorItem & { field?: string }`. `field` is the key `onResponseReject` lifts for forms.
- `CURRENT_TITLES` (internal) maps 413 to `Content Too Large` and 422 to `Unprocessable Content`. These are the current RFC 9110 names, which Node's `STATUS_CODES` still spells the older way.

## Relationships
- It imports `ErrorItem` and `Problem` from `@types` and `STATUS_CODES` from `node:http`.
- It is used by specs that need a rejected-call value:
  - the HTTP infrastructure specs (`envelope`, `http-etag`, `http`, `problem`);
  - the app specs (`forget-viewer-queries`, `forget-viewer-queries-session`, `router/password-question`);
  - the module specs for `admin-key` and `notes` (views, session, store, unsaved edit, note transition).
- Module-owned entity factories (`anAccount`, `aUser`, `aTask`, …) are not here. They live in sibling `fixtures-<module>.ts` files.

## Notes
- `Problem` has no response schema in `contracts/rest.generated/schemas.zod.ts`, so `aProblem` is typed on the generated type but not parsed through the contract.
- The sibling module fixtures do parse what they build through the generated response schema. Each carries a `requires-module` header, so stripping a module removes its fixture too.
