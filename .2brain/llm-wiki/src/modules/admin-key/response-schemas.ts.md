---
source: src/modules/admin-key/response-schemas.ts
source_sha256: 52eea01f36196a9f234e6df40481d67da205c5f5abe607cbead287dcabed71c4
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-14T08:18:28.166896+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/admin-key/response-schemas.ts

## Purpose
Declares the response-schema routes for the `admin-key` backend module, which in the generated table has a single operation: the key check. These rows are used for validating response envelopes (contract validation) for that operation.

## Key elements
- `adminKeyResponseSchemas: ResponseSchemaRoute[]` — the module's exported list of response-schema routes, built by calling `routesForModules(schemas, ['admin-key'])`. This selects only the routes attributed to the `admin-key` module from the generated `@api/schemas`.

## Relationships
- Imports `* as schemas` from `@api/schemas`, the generated schemas that are passed to the helper.
- Imports `routesForModules` and the `ResponseSchemaRoute` type from `@/infrastructure/http/response-schema-map`.
- The doc comment says it is registered through the module manifest. The manifest is not part of this file and no dependency-graph neighbors are listed.

## Notes
- Because registration goes through the module manifest, deleting the module folder turns off contract validation for the key check.
- The module name string `'admin-key'` must match the module attribution in the generated table. The file does not show what happens on a mismatch.
- See `docs/understand/modules.md#the-module-template` (referenced in the file) for the module template convention.
