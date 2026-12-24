---
source: tests/unit/infrastructure/http/response-schema-map.spec.ts
source_sha256: b927cbc0c078987fb17609526b19716a6f3896cde663196ee516ce1076d6929e
context_sha256: 159984057f9844fca37dbd6aaf7afaabc64d951a6c022b5635045f60decf94c8
generated_at: 2026-12-24T23:29:36.398446+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/infrastructure/http/response-schema-map.spec.ts

## Purpose
Unit tests for the route → response-schema lookup in `src/infrastructure/http/response-schema-map.ts`. That lookup lets `orvalMutator` validate a live response without being told which operation it serves. The tests guard two properties that are easy to break and hard to spot in code review: **anchoring** (patterns anchored at both ends, so `[^/]+` can't absorb adjacent literal segments) and **ordering** (`find()` returns the first match, so the order of rows matters). The mutator's own behaviour is covered separately in `http-validate-responses.spec.ts`.

## Key elements
- **Top-level `beforeEach`**: calls `loadResponseSchemas(collectModuleResponseSchemas(enabledModules))`. This wires in the real module registry as `src/main.ts` does, and the promise is returned so rows are installed before each test. It runs before every test because the `resolveResponseSchema` block swaps the rows.
- **`schemaByName(name)`**: looks up a generated schema by export name from `@api/schemas`, using `asStub`. Tests use string-only tables because putting a Zod schema in an `it.each` title exhausts the worker heap.
- **`ID`**: a representative ObjectId, substituted for every `{param}` and used in the parameterised-route tests.
- **`ROUTE_KEYS`**: `"METHOD pattern.source"` for each row in the generated `ROUTES` from `@api/routes`.
- **`SPEC_OPERATIONS`**: `[method, path, schemaName]` tuples built by parsing `openapi.yaml`, using `yaml` and `process.cwd()`. `{param}` placeholders become `ID`, and the schema name is `<OperationId>Response`. Because it comes from the spec, it can't drift from the table.
- **`describe('routeSchemas table')`**:
  - Every spec operation resolves to a schema. The failure output is the list of unmapped operations.
  - Every `bodySchemaName` in the generated routes exists in `@api/schemas`, plus a canary that more than two routes name a body schema.
  - `resolveRequestSchema('PATCH', '/notes/<ID>')` returns `UpdateNoteByIdBody`, and a GET returns `undefined`.
  - There are no duplicate method+pattern rows.
  - Per-operation `it.each` checks: each operation resolves to its expected schema, does not claim `${path}/deeper` (trailing anchor), does not claim `/prefixed${path}` (leading anchor), and requires a non-empty id segment.
- **`widgetRows`**: invented `ResponseSchemaRoute[]` rows for `/widgets`. They cover four methods on one path, a literal sub-route `/widgets/[^/]+/detail`, and a parameterised `/widgets/[^/]+`. The schema values are arbitrary real ones, and only their identity is asserted.
- **`describe('resolveResponseSchema')`**: mechanism tests against `widgetRows`, installed by an inner `beforeEach` through `loadResponseSchemas`. The visible tests cover a simple route, method distinction, a parameterised route, and lowercase methods. The tail of the file is not shown here.

## Relationships
- **`tests/support/stub.ts`**: supplies `asStub`, used in `schemaByName` to treat the `@api/schemas` namespace as a `Record<string, unknown>`.
- Under test: `loadResponseSchemas`, `resolveRequestSchema`, `resolveResponseSchema` and the `ResponseSchemaRoute` type from `@/infrastructure/http/response-schema-map`.
- Other imports: generated `ROUTES` (`@api/routes`), generated `@api/schemas`, `collectModuleResponseSchemas` from `@/kernel/registry`, and `enabledModules` from `@/modules`.

## Notes
- The file declares `// requires-module: notes`, and the body-schema assertions use notes operations.
- The generated route table is sorted by ascending param count, so this file only checks that `resolveResponseSchema` respects whatever order it is given.
- Mechanism tests deliberately use `/widgets` rather than a real domain, so deleting a domain module doesn't break a core spec.
- Inner `describe` rows replace module rows, and the outer `beforeEach` restores the real ones for every other test. This keeps the tests safe under shuffled order.
- Spec coverage is complete by construction. There is no exclusion list of operations the client doesn't call.
