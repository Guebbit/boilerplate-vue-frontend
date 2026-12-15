---
source: src/modules/notes/response-schemas.ts
source_sha256: 07b2f11ac076699f92bc259882e40a93919ae3827f4ed1ba23e2b8e8d3ca4496
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-14T10:52:31.948268+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/notes/response-schemas.ts

## Purpose
Declares the response-envelope schemas for the `notes` backend module. It lets the generated response-schema table pick up every `note` operation automatically, without a line per route. Registering it through the module manifest means enabling the domain turns contract validation on, and deleting the folder turns it off.

## Key elements
- `noteResponseSchemas: ResponseSchemaRoute[]`: the module's only export. It is built by calling `routesForModules(schemas, ['notes'])`, which selects the operations in the generated `@api/schemas` that belong to the `notes` module.

## Relationships
- Imports `* as schemas` from `@api/schemas`, the generated API schemas that `routesForModules` filters.
- Imports `routesForModules` and the `ResponseSchemaRoute` type from `@/infrastructure/http/response-schema-map`. That file's `ResponseSchemaRoute` docblock states the two rules every row obeys.
- The module manifest registers the export. The manifest isn't shown here and isn't in the listed graph neighbors.

## Notes
- The module name `'notes'` must match the backend module name used by the generated table's attribution. The file says operations are attributed to the "backend module of the same name".
- Every module has a file like this, and each lists only its own operations.
- The file's `@see` tag points to `docs/understand/modules.md#the-module-template`.
