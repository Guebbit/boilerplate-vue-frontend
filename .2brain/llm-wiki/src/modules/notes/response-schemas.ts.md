---
source: src/modules/notes/response-schemas.ts
source_sha256: 07b2f11ac076699f92bc259882e40a93919ae3827f4ed1ba23e2b8e8d3ca4496
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-14T08:21:02.185127+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/notes/response-schemas.ts

## Purpose
Declares the response-envelope schemas for the `notes` backend module. It collects every `note` operation from the generated API schemas, so the module gets contract validation without a hand-written line per route. The module's manifest registers it.

## Key elements
- `noteResponseSchemas: ResponseSchemaRoute[]`: the module's list of response-schema rows. It is built by calling `routesForModules(schemas, ['notes'])`, which picks the operations the generated table attributes to the `notes` module.

## Relationships
- `@api/schemas`: the generated schemas, used as the source table that `routesForModules` filters.
- `@/infrastructure/http/response-schema-map`: provides `routesForModules` and the `ResponseSchemaRoute` type. The file's docblock points to `ResponseSchemaRoute` for the two rules every row obeys.
- Module manifest: the docblock says `noteResponseSchemas` is registered through it, but the manifest isn't part of this file.

## Notes
- Because the manifest registers it, enabling the domain turns its contract validation on, and deleting the module folder turns it off.
- New `note` operations appear automatically once they are in the generated schemas. No edit to this file is needed.
- The file's `@see` tag points to `docs/understand/modules.md#the-module-template` for the module template convention.
