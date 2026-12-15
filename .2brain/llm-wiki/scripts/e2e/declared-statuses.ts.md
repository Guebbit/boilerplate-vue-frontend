---
source: scripts/e2e/declared-statuses.ts
generated_at: 2026-12-14T09:34:45.106256+00:00
model: claude-code:claude-sonnet-5-5
---

# scripts/e2e/declared-statuses.ts

## Purpose
Determines which HTTP statuses the OpenAPI contract declares for a single operation. It guards stubbed failure rows in e2e tests: a stub that answers a status the contract never lists for that operation exercises a branch the server cannot produce, which is spec drift. It is pure over the YAML text, so it can be unit-tested without a browser.

## Key elements
- `declaredStatuses(openApiYaml, method, pathTemplate)` — the only export. Parses the YAML, looks up `paths[pathTemplate][method.toLowerCase()].responses`, and returns the numeric status codes sorted ascending.
  - Only keys matching exactly three digits (`/^\d{3}$/`) are kept. `default` and range keys such as `4XX` are skipped, since a stub could not name them.
  - Returns an empty array when the path, method, or `responses` is missing from the contract.
- `OpenApiPaths` (internal interface) — the minimal slice of an OpenAPI document the module reads (`paths` → method → `responses`).

## Relationships
- `cypress.config.ts` — the Cypress task there reads the synced root `openapi.yaml` and calls `declaredStatuses` to validate stubbed statuses.
- `tests/unit/scripts/e2e/declared-statuses.spec.ts` — the unit suite that pins this function's behavior.
- `tests/cross-cutting/module-map.spec.ts` — a graph neighbor. The file gives no sign of how the two interact.

## Notes
- `pathTemplate` must be spelled exactly as in the contract (e.g. `/orders/{id}/cancel`). Only the `method` is case-insensitive.
- Uses the `yaml` package's `parse`, and `Array.prototype.toSorted` for the numeric sort.
- The parsed document is cast to `OpenApiPaths` without validation.
