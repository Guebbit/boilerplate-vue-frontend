---
source: src/modules/account/response-schemas.ts
generated_at: 2026-12-14T10:13:14.243453+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/account/response-schemas.ts

## Purpose
Declares the response-schema rows for the `account` backend module. Each row is a route-to-response-envelope schema mapping used for contract validation of the account endpoints this module calls. The rows come from the generated route table (`contracts/rest.generated/routes.ts`, built from `openapi.yaml`'s `x-module` stamps).

## Key elements
- `accountResponseSchemas: ResponseSchemaRoute[]` is the module's only export. It is built with `routesForModules(schemas, ['account'])`, which selects every operation the generated table attributes to `account` and pairs it with its schema from `@api/schemas`.

## Relationships
- Imports `routesForModules` and the `ResponseSchemaRoute` type from `@/infrastructure/http/response-schema-map`. That file's `ResponseSchemaRoute` docblock defines the two rules every row obeys. Its `SESSION_AND_BOOT_SCHEMA_NAMES` is what excludes the session boot-path schemas.
- Imports all schemas from `@api/schemas` as a namespace and passes them to `routesForModules`.
- Registered through the module manifest, per the source docblock. The manifest is not shown here.

## Notes
- Because the export is registered through the manifest, enabling the account domain turns its contract validation on, and deleting the module folder turns it off.
- The four boot-path calls made by `src/infrastructure/session.ts` are deliberately excluded from this list. They are handled via `SESSION_AND_BOOT_SCHEMA_NAMES` in `response-schema-map.ts`.
- The list is derived, not hand-written. Changes go through `openapi.yaml`'s `x-module` stamps and regeneration, not through this file.
