---
source: src/modules/api-keys/response-schemas.ts
source_sha256: fa23b85706ee6f5185a7376daba38f39c468b32ae61552289c79e94c78e51bff
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-14T10:38:33.119839+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/api-keys/response-schemas.ts

## Purpose
Declares the response-schema rows for the `api-keys` backend module. These are the operations that the generated route table (built from `openapi.yaml`'s `x-module` stamps) attributes to `api-keys`. The module manifest registers them, so enabling the domain turns its response-contract validation on and deleting the folder turns it off.

## Key elements
- `apiKeysResponseSchemas: ResponseSchemaRoute[]` is the file's only export. It is built by calling `routesForModules(schemas, ['api-keys'])`, which selects the routes stamped for the `api-keys` module and pairs them with the schemas from `@api/schemas`.

## Relationships
- Imports `* as schemas` from `@api/schemas`, the schema collection passed to `routesForModules`.
- Imports `routesForModules` and the `ResponseSchemaRoute` type from `@/infrastructure/http/response-schema-map`. The `ResponseSchemaRoute` docblock there states the two rules every row obeys.
- The module manifest consumes `apiKeysResponseSchemas`. This comes from the file's own docblock, and the manifest file is not among the listed graph neighbors.

## Notes
- The file has no hand-written routes. Its contents depend on the generated route table and the `x-module: api-keys` stamps in `openapi.yaml`.
