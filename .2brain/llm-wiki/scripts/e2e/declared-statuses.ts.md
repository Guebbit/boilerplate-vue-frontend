---
source: scripts/e2e/declared-statuses.ts
source_sha256: da9ed14a0cc38647f43ffb8e5deb212acf4e4244fa5af543291f6fd4bcf3569f
context_sha256: 01b21201bb70edf26413589efc37892f4338bba442662c3ad25ee775dcb8dc49
generated_at: 2026-12-14T07:47:06.407269+00:00
model: claude-code:claude-sonnet-5-5
---

# scripts/e2e/declared-statuses.ts

## Purpose
Determines which HTTP status codes the OpenAPI contract declares for a single operation. It guards stubbed failure rows in e2e tests: a stub that returns a status the contract never lists for that operation exercises a branch the server cannot produce, which is spec drift. The function is pure over the YAML text, so unit tests can cover it without a browser.

## Key elements
- `declaredStatuses(openApiYaml, method, pathTemplate)`: parses the YAML and looks up `paths[pathTemplate][method.toLowerCase()].responses`. It returns the three-digit numeric keys as numbers, sorted ascending. It returns an empty array if the path or method is not in the contract.
- `OpenApiPaths` (internal interface): the minimal slice of an OpenAPI document that the module reads, `paths → method → responses`.

## Relationships
- `cypress.config.ts`: a Cypress task there calls `declaredStatuses` to validate stubbed statuses against the contract.
- `tests/unit/scripts/e2e/declared-statuses.spec.ts`: the unit suite that pins this function's behavior.

## Notes
- `default` and range keys such as `4XX` are skipped, because only keys matching `/^\d{3}$/` count as statuses a stub could name.
- `pathTemplate` must match the contract's spelling exactly, for example `/orders/{id}/cancel`. `method` is case-insensitive.
- Uses `parse` from the `yaml` package. It casts the result to `OpenApiPaths` without validation, so a malformed document is not checked beyond optional chaining.
- Sorting uses `toSorted`, which needs a runtime that supports it (Node 20+).
