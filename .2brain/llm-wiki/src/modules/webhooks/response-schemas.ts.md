---
source: src/modules/webhooks/response-schemas.ts
source_sha256: e0ecfdde45c4c288b325e3ae5298b3521453b7b64ae5c353d9b31cf3c454310f
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-14T11:19:59.976885+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/webhooks/response-schemas.ts

## Purpose
Declares the response-schema rows for the `webhooks` backend module. It selects every operation that `openapi.yaml`'s `x-module` stamps attribute to `webhooks`. This lets the module register its own response-envelope validation.

## Key elements
- `webhooksResponseSchemas: ResponseSchemaRoute[]` is the file's only export. It is built by calling `routesForModules(schemas, ['webhooks'])`, where `schemas` is the namespace import of `@api/schemas`.
- `routesForModules` and the `ResponseSchemaRoute` type come from `@/infrastructure/http/response-schema-map`. The two rules every row obeys are documented on `ResponseSchemaRoute`'s docblock, not in this file.

## Relationships
- `@api/schemas` supplies the schema objects.
- `@/infrastructure/http/response-schema-map` supplies the `routesForModules` helper and the row type.
- The docblock says the array is registered through the module manifest. Enabling the domain turns its contract validation on, and deleting the folder turns it off. The manifest itself is not visible here.

## Notes
- The file has no hand-written rows. Its rows follow from the `x-module: webhooks` stamps in `openapi.yaml`, as reflected in the generated route table the module header mentions. To change coverage, change those stamps (and regenerate), not this file.
