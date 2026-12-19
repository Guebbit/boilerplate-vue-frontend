---
source: scripts/e2e/declared-statuses.ts
generated_at: 2026-12-19T06:01:51.304487+00:00
model: claude-code:claude-sonnet-5-5
---

# scripts/e2e/declared-statuses.ts

## Purpose
Answers which HTTP statuses the OpenAPI contract declares for one operation. It guards stubbed failure rows in E2E tests. A stub that returns a status the contract never lists for that operation tests a branch the server can't produce, which is spec drift. The function is pure over the YAML text, so unit tests can cover it without a browser.

## Key elements
- `declaredStatuses(openApiYaml, method, pathTemplate): number[]` is the only export.
  - It parses the YAML with `yaml`'s `parse`.
  - It looks up `paths[pathTemplate][method.toLowerCase()].responses`.
  - It keeps only keys that are exactly three digits (`/^\d{3}$/`), converts them to numbers, and returns them in ascending order.
  - It skips `default` and range keys such as `4XX`, because a stub can't name them.
  - It returns `[]` when the path or method isn't in the contract.
- `OpenApiPaths` is an internal interface describing the slice of the OpenAPI document the function reads. It is not exported.

## Relationships
- `cypress.config.ts`: a Cypress task there reads the synced root `openapi.yaml` and calls `declaredStatuses` with its text to check stubbed statuses.
- `tests/unit/scripts/e2e/declared-statuses.spec.ts`: the unit suite that pins this behavior.
- `tests/cross-cutting/module-map.spec.ts`: listed as a graph neighbor. The file content doesn't show any interaction with it.

## Notes
- `method` is case-insensitive. `pathTemplate` must match the contract's spelling exactly, for example `/orders/{id}/cancel`. There is no normalization of path parameters.
- The result is `[]` both for an unknown operation and for one that declares no numeric statuses, so callers can't tell these cases apart.
- The code uses `Array.prototype.toSorted`, which needs a runtime that supports it (Node 20+).
