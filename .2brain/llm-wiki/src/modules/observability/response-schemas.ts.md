---
source: src/modules/observability/response-schemas.ts
source_sha256: 8b5f658de4795e040a43d5df60bc9966504b545dfdeaabdc121a3a008f2f8fc7
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-14T11:04:20.184781+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/observability/response-schemas.ts

## Purpose
Declares the response-schema rows for the `observability` backend module. It collects every operation that the generated route table attributes to `observability` (the table is generated from `openapi.yaml`'s `x-module` stamps), so the HTTP layer can validate those response envelopes.

## Key elements
- `adminResponseSchemas: ResponseSchemaRoute[]` — the file's only export. It is built by calling `routesForModules(schemas, ['observability'])`, where `schemas` is the `@api/schemas` namespace.

## Relationships
The dependency graph lists no neighbors. The imports in the file show these links:
- `@api/schemas` — supplies the schema namespace passed to `routesForModules`.
- `@/infrastructure/http/response-schema-map` — provides `routesForModules` and the `ResponseSchemaRoute` type. The type's docblock holds the two rules every row obeys.
- The module manifest registers `adminResponseSchemas`, per the docblock. The manifest is not shown here.

## Notes
- The rows are derived from the generated route table and the `x-module` stamps in `openapi.yaml`. They are not hand-listed, so the module name string `'observability'` is the only thing to edit here.
- Per the docblock, registration goes through the module manifest. Enabling the domain turns its contract validation on, and deleting the module folder turns it off.
