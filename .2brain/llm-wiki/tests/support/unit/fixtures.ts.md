---
source: tests/support/unit/fixtures.ts
generated_at: 2026-12-19T04:36:11.819157+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/support/unit/fixtures.ts

## Purpose
Typed test-data factory for the one contract shape the shell's own unit specs build: the problem details (RFC 9457) a failed HTTP call rejects with. It is typed against the generated `Problem`, so a member the contract adds or requires becomes a compile error here instead of silent drift.

## Key elements
- `aProblem(status, errors, detail?)`: returns a `Problem` with `type: 'about:blank'`, `status`, `errors`, and a `title` and `detail`. `detail` defaults to the first error's `message`, or `''` if there are no errors. `title` comes from `CURRENT_TITLES`, then Node's `STATUS_CODES`, then `'Error'`.
- `ProblemItem` (internal type): `ErrorItem & { field?: string }`. `field` is the key `onResponseReject` lifts for the forms.
- `CURRENT_TITLES` (internal): overrides 413 → `Content Too Large` and 422 → `Unprocessable Content`. Node's `STATUS_CODES` still uses the older spellings for these.

## Relationships
- Imports `ErrorItem` and `Problem` from `@types` and `STATUS_CODES` from `node:http`.
- The neighbor specs are the consumers. They are the admin-key, notes and `use-note-transition` module specs, the `forget-viewer-queries` app specs, and the HTTP specs (`envelope`, `http-etag`, `http`, `problem`, `step-up`). The observability `store-faro` spec and the `use-stale-record` util spec also use it. They call `aProblem` to build rejection values.
- Module-owned entities (`anAccount`, `aUser`, `aTask`, …) live in sibling `fixtures-<module>.ts` files, not here. Each of those parses what it builds through the generated response schema and carries a `requires-module` header, so stripping a module removes its fixtures too.

## Notes
- `Problem` has no response schema in the generated REST contract schemas (`schemas.zod.ts`). `aProblem` is therefore typed on the generated type but not parsed through the contract, unlike the module fixtures.
- This file is a fork of the paired backend's `body-of.ts` test helper and is not kept in step with it.
