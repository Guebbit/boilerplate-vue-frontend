---
source: tests/unit/infrastructure/http/response-schema-map.spec.ts
source_sha256: 6c4baf2470a56dea134ec1de88a6ba7c737d197492ff11fba0bbb746e6cc6e33
context_sha256: 51b8e8ee57ac3bba101a5fe76714d973a6dd160b07ca4ac7d9d35fdb067911ca
generated_at: 2026-12-19T04:42:08.562395+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/infrastructure/http/response-schema-map.spec.ts

## Purpose
Unit tests for the route → response-schema lookup in `src/infrastructure/http/response-schema-map.ts`. That lookup lets `orvalMutator` validate a live response without being told which operation it serves. The tests guard two properties that are easy to break silently and hard to spot in review: pattern **anchoring** (a `[^/]+` segment must not absorb adjacent literal segments) and **ordering** (`find()` returns the first match, so literal siblings must precede same-depth `{param}` rows). The route table is now generated, so the tests check that `resolveResponseSchema` respects whatever order it is given.

## Key elements
- **Top-level `beforeEach`**: calls `loadResponseSchemas(collectModuleResponseSchemas(enabledModules))`. This wires modules in as `src/main.ts` does. Without it the lookup would return `undefined` for every domain endpoint and the file would pass by testing nothing. It runs before each test because the `resolveResponseSchema` block swaps rows.
- **`schemaByName(name)`**: looks up a generated schema by export name from `@api/schemas`. The table stays string-only because passing a Zod schema into `it.each` titles exhausts worker heap.
- **`ID`**: a representative ObjectId, substituted for every `{param}`.
- **`SPEC_OPERATIONS`**: `[method, path, schemaName]` tuples parsed from `openapi.yaml` with `yaml`. `{param}` placeholders become `ID`, and the schema name is `<OperationId>Response`.
- **`ROUTE_KEYS`**: `method + pattern.source` for each row in the generated `ROUTES` from `@api/routes`.
- **Source-scan helpers** (`listSourceFiles`, `importClauseNames`, `importedApiFunctionNames`, `IMPORTED_API_FUNCTION_NAMES`, `operationIdFromSchemaName`, `isImportedByApp`): scan non-test `.ts`/`.vue` files under `src/` for names imported from `@api`. They map a schema name back to its operation function, also checking the `…WithMultipart` spelling for content-type-split operations.
- **`describe('routeSchemas table')`** covers:
  - Every operation in `openapi.yaml` resolves to a schema.
  - Every `bodySchemaName` in the generated routes names a real schema in `@api/schemas`, with a canary that more than two routes name one.
  - `resolveRequestSchema('PATCH', '/notes/<ID>')` returns `UpdateNoteByIdBody`, and the `GET` returns `undefined`.
  - No duplicate method and pattern rows.
  - Per-operation `it.each` checks that each route resolves to its schema, doesn't claim a `/deeper` path, doesn't claim a `/prefixed` path, and requires a non-empty id segment.
- A further block follows that checks parity for operations the app actually calls. It is cut off in the source I was given, so it isn't described here.

## Relationships
- **`tests/support/stub.ts`**: provides `asStub`, used in `schemaByName` to treat the `@api/schemas` namespace as an indexable record.
- **`tests/unit/scripts/mutation/ci/waves.spec.ts`**: no interaction is visible in this file's content.
- Under test: `loadResponseSchemas`, `resolveRequestSchema`, `resolveResponseSchema` and the `ResponseSchemaRoute` type from `@/infrastructure/http/response-schema-map`.
- Also uses: `ROUTES` from `@api/routes`, `@api/schemas`, `collectModuleResponseSchemas` from `@/kernel/registry`, and `enabledModules` from `@/modules`.

## Notes
- The file starts with a `// requires-module: notes` marker.
- Reading `openapi.yaml` and `src/` uses `process.cwd()`, because `import.meta.url` is not a file URL under the jsdom transform.
- Coverage of every spec operation is described as true by construction, because module rows are claimed per `x-module`. There is no hand-kept exclusion list.
- Keep `it.each` tables string-only (see `schemaByName`).
