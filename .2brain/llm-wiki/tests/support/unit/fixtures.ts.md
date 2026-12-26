---
source: tests/support/unit/fixtures.ts
source_sha256: f14591b9d4c8b128e70f5a36d50b5dd0b5b52fbd24329bb9ab039c4f89fe6b4a
context_sha256: 369d31724b16d68055d8671a63b64b755368785a22f3e23f6311fa95e04be37a
generated_at: 2026-12-24T23:25:18.923676+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/support/unit/fixtures.ts

## Purpose
Typed factory for the one contract shape the shell's own unit specs build: `aProblem`, the problem details (RFC 9457) a failed HTTP call rejects with. It is typed against the generated `Problem`, so a member the contract adds or requires becomes a compile error here instead of unnoticed drift.

## Key elements
- `aProblem(status, errors, detail?)`: returns a `Problem` with `type: 'about:blank'`, a `title` derived from `status`, the given `status`, `detail`, and `errors`.
  - `detail` defaults to the first error's `message`, or `''` if there are no errors.
  - `title` comes from `CURRENT_TITLES`, then Node's `STATUS_CODES`, then falls back to `'Error'`.
- `ProblemItem` (internal type): `ErrorItem & { field?: string }`. `field` is the key `onResponseReject` lifts for forms.
- `CURRENT_TITLES` (internal): maps `413` to `Content Too Large` and `422` to `Unprocessable Content`. Node's `STATUS_CODES` still uses the older spellings for these.

## Relationships
- Imports `ErrorItem` and `Problem` from `@types` (the generated contract types) and `STATUS_CODES` from `node:http`.
- Imported as a shared builder by the shell's unit specs. These include the HTTP infrastructure specs (`envelope`, `http-etag`, `http`, `problem`, `step-up`), `store-faro`, `use-stale-record`, the `forget-viewer-queries*` specs, and the admin-key and notes module specs listed as neighbors.
- Module-owned entities (`anAccount`, `aUser`, `aTask`, …) are not here. They live in `fixtures-<module>.ts` files beside this one.

## Notes
- `Problem` has no response schema in the generated contract schemas. This fixture is typed on the generated type but is not parsed through the contract. The module fixtures do parse through the generated response schema.
- Each `fixtures-<module>.ts` carries a `requires-module` header, so stripping a module takes its fixtures with it.
- This is a fork of the paired backend's `body-of.ts` test helper and is not kept in step with it.
