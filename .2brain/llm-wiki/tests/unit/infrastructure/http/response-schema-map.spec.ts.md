---
source: tests/unit/infrastructure/http/response-schema-map.spec.ts
source_sha256: 23900899874b03cae78efc309731a6763cd33dfd1e7fca7981093de26873804b
context_sha256: 159984057f9844fca37dbd6aaf7afaabc64d951a6c022b5635045f60decf94c8
generated_at: 2026-12-24T23:54:54.061890+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/infrastructure/http/response-schema-map.spec.ts

## Purpose
Unit tests for the route → response-schema lookup in `src/infrastructure/http/response-schema-map.ts`. That table lets `orvalMutator` validate a live response without knowing which operation it serves. The tests guard two properties that are hard to spot in code review: every pattern is anchored at both ends, and `find()` returns the first match, so the order of rows matters. The file complements `http-validate-responses.spec.ts`, which covers the mutator's behaviour, while this file covers the lookup it depends on.

## Key elements
- **File-level `beforeEach`**: calls `loadResponseSchemas(collectModuleResponseSchemas(enabledModules))`, which wires in the real modules the way `src/main.ts` does. Without it, domain endpoints would resolve to `undefined` and the tests would pass while testing nothing. It runs before every test because the `resolveResponseSchema` block swaps the rows.
- **`schemaByName(name)`**: looks up a generated schema by its export name from `@api/schemas`. The `it.each` tables stay string-only because putting a Zod schema in a test title exhausts the worker heap.
- **`ID`**: a representative ObjectId, substituted for every `{param}` placeholder.
- **`ROUTE_KEYS`**: the `method pattern.source` keys of the generated `ROUTES` from `@api/routes`.
- **`SPEC_OPERATIONS`**: `[method, path, schemaName]` tuples built by parsing `openapi.yaml` (read via `process.cwd()`) with `yaml`. Each schema name is `<OperationId>Response`.
- **`describe('routeSchemas table')`**:
  - Every spec operation resolves to a schema, and the failure output lists the unmapped operations.
  - Every `bodySchemaName` in the generated routes exists in `@api/schemas`. A canary also asserts that more than 40 routes name a body schema.
  - `resolveRequestSchema('PATCH', '/account')` returns `UpdateAccountBody`, and `GET /account` returns `undefined`.
  - There are no duplicate method and pattern rows.
  - Per-operation `it.each` checks that each route resolves to its named schema, does not claim a `/deeper` path, does not claim a `/prefixed` path (the two anchor checks), and requires a non-empty id segment.
- **`widgetRows`**: invented `ResponseSchemaRoute` rows under `/widgets`. They cover four methods on one path, a literal sub-route `/widgets/[^/]+/detail`, and a `/widgets/[^/]+` parameter route. The schema values are arbitrary real schemas, and only their identity is asserted.
- **`describe('resolveResponseSchema')`**: a nested `beforeEach` replaces the module rows with `widgetRows`. It tests simple collection routes, method distinction, parameterised routes, and lowercase methods (Axios does not normalise `config.method`). The rest of the file is not shown here.

## Relationships
- **`tests/support/stub.ts`**: provides `asStub`, which `schemaByName` uses to treat the `@api/schemas` namespace as a `Record<string, unknown>`.
- **Under test**: `loadResponseSchemas`, `resolveRequestSchema`, `resolveResponseSchema` and the `ResponseSchemaRoute` type from `@/infrastructure/http/response-schema-map`.
- **Other inputs**: the generated `@api/routes` (`ROUTES`), `@api/schemas`, `collectModuleResponseSchemas` from `@/kernel/registry`, and `enabledModules` from `@/modules`.

## Notes
- The header comment `// requires-module: account, notes, locales` marks the modules this spec needs. The `widgetRows` mechanism tests deliberately avoid depending on domain modules like `/products`, so deleting a module does not break the core spec.
- The OpenAPI coverage test checks that the enabled modules together cover every documented operation. There is no exclusion list, because coverage is complete by construction.
- The generated route table is ordered by ascending param count. These tests do not re-prove that ordering. They check only that `resolveResponseSchema` respects whatever order it is given.
- Loading is asynchronous (lazy), so `beforeEach` returns the promise.
