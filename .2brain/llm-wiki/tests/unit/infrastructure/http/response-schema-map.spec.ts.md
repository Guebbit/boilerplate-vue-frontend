---
source: tests/unit/infrastructure/http/response-schema-map.spec.ts
source_sha256: 6c4baf2470a56dea134ec1de88a6ba7c737d197492ff11fba0bbb746e6cc6e33
context_sha256: 159984057f9844fca37dbd6aaf7afaabc64d951a6c022b5635045f60decf94c8
generated_at: 2026-12-14T09:05:50.888948+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/infrastructure/http/response-schema-map.spec.ts

## Purpose
Unit tests for the route → response-schema lookup in `src/infrastructure/http/response-schema-map.ts`, which `orvalMutator` uses to validate live responses without being told which operation it is serving. The tests guard two properties that are easy to break silently in review: pattern **anchoring** (both `^` and `$`, so `[^/]+` can't absorb adjacent literal segments) and **ordering** (`find()` returns the first match, so literal siblings must precede same-depth `{param}` routes). The table itself is generated (`scripts/contracts/generate-route-table.ts`), so this file only verifies that `resolveResponseSchema` respects whatever order it is given.

## Key elements
- **Global `beforeEach`**: awaits `loadResponseSchemas(collectModuleResponseSchemas(enabledModules))`, wiring modules in as `src/main.ts` does. This is needed because rows load lazily and live in per-module `response-schemas.ts` files. It runs before every test because the `resolveResponseSchema` block swaps rows, which would otherwise leak under shuffled order.
- **`schemaByName(name)`**: looks up a generated schema by export name from `@api/schemas` (via `asStub`). Tables stay string-only because putting a Zod schema in an `it.each` title exhausts the worker heap.
- **`ID`**: a representative ObjectId substituted for every `{param}` in spec paths.
- **`operationIdFromSchemaName`, `isImportedByApp`**: map a `…Response` schema name back to its operation ID. They also check the `…WithMultipart` spelling for operations orval splits by content type.
- **`listSourceFiles`, `importClauseNames`, `importedApiFunctionNames`, `IMPORTED_API_FUNCTION_NAMES`**: scan `src/` (excluding `tests`) for names imported from `@api`, to learn which generated functions the app actually calls.
- **`ROUTE_KEYS`**: `method + pattern.source` for each row in the generated `ROUTES` from `@api/routes`.
- **`SPEC_OPERATIONS`**: built by parsing `openapi.yaml` (with `yaml`) into `[METHOD, path, schemaName]` tuples, with `{param}` replaced by `ID`.
- **`routeSchemas table` suite**:
  - Every `openapi.yaml` operation resolves to a schema.
  - Every generated `bodySchemaName` exists in `@api/schemas`, with a canary that more than 2 routes name one.
  - `resolveRequestSchema` returns `UpdateNoteByIdBody` for `PATCH /notes/:id` and `undefined` for `GET`.
  - No duplicate method and pattern rows.
  - Each spec operation resolves to its expected schema.
  - Per-row negative checks: a `/deeper` suffix and a `/prefixed` prefix must not resolve to the same schema (trailing `$` and leading `^`).
  - For routes with an id, an empty id segment (e.g. `/users/`) must not resolve to the same schema (`[^/]+`, not `*`).
- A further block follows, covering operations the app actually calls (derived from `src/` imports). Its content is beyond what is shown here.

## Relationships
- `tests/support/stub.ts`: supplies `asStub`, used to index the `@api/schemas` namespace by string name.
- Under test: `@/infrastructure/http/response-schema-map` (`loadResponseSchemas`, `resolveRequestSchema`, `resolveResponseSchema`, `ResponseSchemaRoute` type).
- Fixtures and inputs: `@api/routes` (`ROUTES`), `@api/schemas`, `@/kernel/registry` (`collectModuleResponseSchemas`), and `@/modules` (`enabledModules`).

## Notes
- The file is tagged `// requires-module: notes`.
- The spec path is read from `process.cwd()` (the project root under vitest) because `import.meta.url` is not a file URL after the jsdom transform.
- There is no hand-kept exclusion list. The module routes claim every operation their `x-module` names, so coverage of `openapi.yaml` is complete by construction.
- Without the global `beforeEach`, the lookup would return `undefined` for domain endpoints and the suite would pass while testing nothing.
- This file complements `http-validate-responses.spec.ts` (which covers the mutator's behaviour); this one covers the lookup the mutator depends on.
