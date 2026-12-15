---
source: tests/support/unit/fixtures.ts
generated_at: 2026-12-15T05:26:36.380401+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/support/unit/fixtures.ts

## Purpose
Typed factory for the one contract shape the shell's own unit specs build: `aProblem`, the problem details (RFC 9457) a failed HTTP call rejects with. It is typed against the generated `Problem`, so a member the contract adds or requires becomes a compile error here instead of unnoticed drift.

## Key elements
- `aProblem(status, errors, detail?)` returns a `Problem`.
  - `status` is the HTTP status the server answered with.
  - `errors` is the list of `ProblemItem` entries.
  - `detail` defaults to the first error's `message`, or `''` if there are no errors.
  - The returned object has `type: 'about:blank'`, a `title`, `status`, `detail` and `errors`.
- `ProblemItem` (internal type) is `ErrorItem & { field?: string }`. `field` is the key `onResponseReject` lifts for forms.
- `CURRENT_TITLES` (internal) maps 413 to `Content Too Large` and 422 to `Unprocessable Content`. Node's `STATUS_CODES` still uses the older spellings for these.
- The title is resolved as `CURRENT_TITLES[status]`, then `STATUS_CODES[status]`, then `'Error'`.

## Relationships
- It imports `ErrorItem` and `Problem` from `@types`, and `STATUS_CODES` from `node:http`.
- It is used by the HTTP infrastructure specs (`envelope`, `http-etag`, `http`, `problem`, `step-up`) to build failure rejections.
- It is also used by specs for other layers: the admin-key and notes module specs, the `forget-viewer-queries` specs, `store-faro.spec.ts` and `use-stale-record.spec.ts`.
- Module-owned entities (`anAccount`, `aUser`, `aTask`, …) are not here. They live in `fixtures-<module>.ts` files beside this one. Each of those parses its output through the generated response schema and carries a `requires-module` header, so stripping a module removes its fixtures too.

## Notes
- `Problem` has no response schema in the generated contract schemas. `aProblem` is therefore type-checked but not parsed through the contract, unlike the module fixtures.
- The file is a fork of the paired backend's `body-of.ts` test helper and is not kept in step with it.
