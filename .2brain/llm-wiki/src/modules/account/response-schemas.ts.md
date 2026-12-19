---
source: src/modules/account/response-schemas.ts
source_sha256: 2b0409e99bd80c8f2ca1de7a79c2e84677534632a161b4b5572bbc0b4f528ba6
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-19T06:12:31.579393+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/account/response-schemas.ts

## Purpose
Declares the response-schema rows for the `account` backend module. It selects every operation that the generated route table (from `openapi.yaml`'s `x-module` stamps) attributes to `account`. The HTTP layer uses these rows to validate response envelopes.

## Key elements
- `accountResponseSchemas: ResponseSchemaRoute[]` is the only export. It is built with `routesForModules(schemas, ['account'])`, which filters the schemas from `@api/schemas` down to the account module's routes.

## Relationships
- Imports `routesForModules` and the `ResponseSchemaRoute` type from `@/infrastructure/http/response-schema-map`.
- Imports all schemas from `@api/schemas` as a namespace and passes them to `routesForModules`.
- Is registered through the module manifest (per the file's docblock). The graph shows no other direct dependency neighbors.

## Notes
- Registering through the manifest ties validation to the module. Enabling the domain turns contract validation on, and deleting the folder turns it off.
- The four boot-path calls in `src/infrastructure/session.ts` are deliberately excluded from this list. See `SESSION_AND_BOOT_SCHEMA_NAMES` in `response-schema-map.ts`.
- The rules every row obeys are documented on `ResponseSchemaRoute` itself, not in this file.
