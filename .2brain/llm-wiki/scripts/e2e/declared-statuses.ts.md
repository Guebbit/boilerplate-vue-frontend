---
source: scripts/e2e/declared-statuses.ts
source_sha256: da9ed14a0cc38647f43ffb8e5deb212acf4e4244fa5af543291f6fd4bcf3569f
context_sha256: bfcb6434c51add80356c6b5e5a70544a8a05640a1fac139712c61caded5aa5c6
generated_at: 2026-12-24T23:25:40.816159+00:00
model: claude-code:claude-sonnet-5-5
---

# scripts/e2e/declared-statuses.ts

## Purpose
Answers which HTTP statuses the OpenAPI contract declares for a single operation. It guards stubbed failure rows in the e2e tests. A stub that returns a status the contract never lists for that operation would test a branch the server can't produce, which is spec drift. The function is pure over the YAML text, so unit tests can cover it without a browser.

## Key elements
- `declaredStatuses(openApiYaml, method, pathTemplate): number[]` is the only export.
  - It parses the YAML with `yaml`'s `parse`.
  - It looks up `paths[pathTemplate][method.toLowerCase()].responses`.
  - It keeps only keys that are exactly three digits (`/^\d{3}$/`), converts them to numbers, and returns them in ascending order.
  - It skips `default` and range keys such as `4XX`, since a stub can't name them.
  - It returns `[]` when the path, method, or `responses` is missing.
- `OpenApiPaths` is an internal interface. It types only the slice of the OpenAPI document that is read (`paths → method → responses`).

## Relationships
- `cypress.config.ts`: its Cypress task calls `declaredStatuses` with the text of the synced root `openapi.yaml` to validate stubbed failure statuses.
- `tests/unit/scripts/e2e/declared-statuses.spec.ts`: the unit suite that pins this behavior.
- `tests/cross-cutting/module-map.spec.ts`: a graph neighbor of this file. Nothing in the file shows how the two interact.

## Notes
- `method` is case-insensitive, but `pathTemplate` must match the contract's spelling exactly, e.g. `/orders/{id}/cancel`. There is no path normalization.
- The parsed YAML is cast to `OpenApiPaths` without validation.
- The function relies on `Array.prototype.toSorted`, which needs a recent runtime.
