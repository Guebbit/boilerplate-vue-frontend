---
source: src/modules/users/response-schemas.ts
source_sha256: 4e824097a2c23ccf3278edbc5c1058684b3cb0e0698146ac38d6b2d4fe37da15
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-14T11:12:51.731631+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/users/response-schemas.ts

## Purpose
Declares the response-schema rows for the `users` backend module. These rows cover every operation that the generated route table (built from `openapi.yaml`'s `x-module` stamps) attributes to `users`. They are used to validate response envelopes against the API contract.

## Key elements
- `usersResponseSchemas: ResponseSchemaRoute[]` is the file's only export. It is built by calling `routesForModules(schemas, ['users'])`, which selects the routes stamped as belonging to the `users` module.

## Relationships
- `@api/schemas` supplies the schema definitions, imported as a namespace and passed to `routesForModules`.
- `@/infrastructure/http/response-schema-map` supplies the `routesForModules` helper and the `ResponseSchemaRoute` type. The type's own docblock states the two rules every row obeys.
- The file's docblock says `usersResponseSchemas` is registered through the module manifest. No manifest file appears in the graph neighbors, so that registration is not visible here.

## Notes
- The list is derived, not hand-written. Rows come from the generated route table, so changes to which operations belong to `users` are made through the `x-module` stamps in `openapi.yaml`, not in this file.
- Per the docblock, enabling the domain turns its contract validation on, and deleting the module folder turns it off.
