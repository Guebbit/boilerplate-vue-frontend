---
source: src/modules/personal-tokens/response-schemas.ts
source_sha256: 52d7259aa189ee3c5dc9fe7d272c977f9071086f839ca86fad1e71e60bf5f75e
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-29T06:08:37.706488+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/personal-tokens/response-schemas.ts

## Purpose
Declares the response-schema rows for the `personal-tokens` backend module. These are the rows for every operation that the generated route table (`contracts/rest.generated/routes.ts`, built from the `x-module` stamps in `openapi.yaml`) attributes to `personal-tokens`. They are used for contract validation of API responses.

## Key elements
- `personalTokensResponseSchemas: ResponseSchemaRoute[]` is the module's only export. It is built by calling `routesForModules(schemas, ['personal-tokens'])`. `schemas` is the `@api/schemas` namespace, and the call selects the routes stamped for this module.

## Relationships
- `@api/schemas` supplies the schema namespace passed to `routesForModules`.
- `@/infrastructure/http/response-schema-map` supplies the `routesForModules` helper and the `ResponseSchemaRoute` type. The docblock points to `ResponseSchemaRoute` for the two rules every row obeys.
- The export is registered through the module manifest. Per the docblock, enabling the domain turns its contract validation on, and deleting the module folder turns it off.

## Notes
- The file has no hand-written rows. Its contents come from the generated route table and the `x-module: personal-tokens` stamps in `openapi.yaml`.
- To change which operations are covered, change the OpenAPI stamps and regenerate. Don't edit this file.
