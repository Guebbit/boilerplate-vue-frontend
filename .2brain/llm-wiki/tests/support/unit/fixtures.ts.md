---
source: tests/support/unit/fixtures.ts
generated_at: 2026-12-14T08:52:15.129583+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/support/unit/fixtures.ts

## Purpose
Typed factory for the one contract shape the shell's own unit specs build: `aProblem`, the problem details (RFC 9457) a failed HTTP call rejects with. It is typed against the generated `Problem`, so a member the contract adds or requires becomes a compile error here rather than silent drift. It is a fork of the paired backend's `tests/support/stub.ts` and is not kept in step with it.

## Key elements
- `aProblem(status, errors, detail?)`: builds a `Problem` with `type: 'about:blank'`, `status`, `errors`, and a `title` and `detail`.
  - `title` comes from `CURRENT_TITLES`, then Node's `STATUS_CODES`, then falls back to `'Error'`.
  - `detail` defaults to the first error's `message`, or `''` if there are no errors.
- `ProblemItem` (internal type): `ErrorItem & { field?: string }`. `field` is the key `onResponseReject` lifts for the forms.
- `CURRENT_TITLES` (internal): maps 413 to `Content Too Large` and 422 to `Unprocessable Content`. These are the RFC 9110 names that Node's `STATUS_CODES` still has under older spellings.

## Relationships
- Imports `ErrorItem` and `Problem` types from `@types` (the generated contract types) and `STATUS_CODES` from `node:http`.
- Used by the unit specs that build rejected-call values. These include the HTTP infrastructure specs (`envelope`, `http-etag`, `http`, `problem`, `step-up`), the `forget-viewer-queries` specs, `store-faro.spec.ts`, `use-stale-record.spec.ts`, and the admin-key and notes module specs (views, session, `use-note-transition`).
- Module-owned entities (`anAccount`, `aUser`, `aTask`, and so on) are not here. They live in sibling `fixtures-<module>.ts` files. Each of those parses its output through the generated response schema and carries a `requires-module` header, so stripping a module removes its fixtures too.

## Notes
- `Problem` has no response schema in the generated contract's `schemas.zod.ts`. `aProblem` is therefore typed on the generated type but, unlike the module fixtures, is not parsed through the contract.
- Because titles come from `STATUS_CODES`, an unknown status code gets the title `'Error'`.
