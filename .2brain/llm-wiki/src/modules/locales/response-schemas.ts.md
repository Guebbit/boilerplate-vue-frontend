---
source: src/modules/locales/response-schemas.ts
source_sha256: 311cb424e7a4cae63898aa5337fc47941d2d61116b424dfbf50bc5270625a5e4
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-14T10:44:29.110104+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/locales/response-schemas.ts

## Purpose
Declares the response-schema rows for the `locales` backend module. These rows are every operation that the generated route table (built from `openapi.yaml`'s `x-module` stamps) attributes to `locales`. They let the HTTP layer validate response envelopes for this module's endpoints.

## Key elements
- `localesResponseSchemas: ResponseSchemaRoute[]` — the module's only export. It is built by calling `routesForModules(schemas, ['locales'])`, where `schemas` is the whole `@api/schemas` namespace.

## Relationships
- Imports `routesForModules` and the `ResponseSchemaRoute` type from `@/infrastructure/http/response-schema-map`. That file's `ResponseSchemaRoute` docblock states the two rules every row obeys.
- Imports `@api/schemas` as the source of the schema definitions.
- Per the docblock, it is registered through the module manifest. No graph neighbors are listed, so the registration site isn't visible here.

## Notes
- Because registration goes through the manifest, enabling the domain turns its contract validation on, and deleting the module folder turns it off.
- The i18n boot path's four reads are deliberately left out of this list. See `SESSION_AND_BOOT_SCHEMA_NAMES` in `response-schema-map.ts`.
- The rows are derived, not hand-written. Changes to `x-module` stamps in `openapi.yaml` flow in through the generated routes table.
