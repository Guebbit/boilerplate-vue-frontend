---
source: tests/unit/infrastructure/http/response-schema-map.spec.ts
source_sha256: baefccdc5b36166e265dec5ee7ce63b4100a5dc1d511cc7cbc947e9866b43c94
context_sha256: 2f704335d40b6a28029544c59533b3457fd42e1f5688a9d96027ffff665fb89a
generated_at: 2026-12-14T12:21:06.695096+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/infrastructure/http/response-schema-map.spec.ts

## Purpose
Unit tests for the route → response-schema lookup in `src/infrastructure/http/response-schema-map.ts`. That lookup lets `orvalMutator` validate a live response without being told which operation it serves. The tests guard two properties that are hard to see in code review: **anchoring** (every pattern is anchored at both ends, so a `[^/]+` segment can't absorb adjacent literal segments) and **ordering** (`find()` returns the first match, so literal siblings must precede `{param}` siblings). The route table is generated, so the file now only checks that `resolveResponseSchema` respects whatever order it is given. It complements `http-validate-responses.spec.ts`, which covers the mutator's behaviour.

## Key elements
- **`beforeEach(() => loadResponseSchemas(collectModuleResponseSchemas(enabledModules)))`**: installs the real module registry's rows before every test, as `src/main.ts` does. The `resolveResponseSchema` block swaps rows, so reloading per test keeps results correct under shuffled order. Without it, domain endpoints would resolve to `undefined` and the file would pass by testing nothing.
- **`schemaByName(name)`**: looks up a generated schema in `@api/schemas` by export name. Tables are kept string-only because putting Zod schemas in `it.each` titles exhausts the worker heap.
- **`ID`**: a representative ObjectId substituted for `{param}` placeholders.
- **`SPEC_OPERATIONS`**: `[method, path, schemaName]` tuples built by parsing `openapi.yaml` (via `yaml`, read from `process.cwd()`). `{param}` is replaced by `ID`, and the name is `<OperationId>Response`.
- **`ROUTE_KEYS`**: `method + pattern.source` for every row of the generated `ROUTES`.
- **Source-scan helpers** (`listSourceFiles`, `importClauseNames`, `importedApiFunctionNames`, `IMPORTED_API_FUNCTION_NAMES`, `operationIdFromSchemaName`, `isImportedByApp`): scan `src/` (specs excluded) for names imported from `@api`. They map a schema name back to its operation ID, also accepting the `WithMultipart` spelling for content-type splits.
- **`describe('routeSchemas table')`** tests:
  - Every OpenAPI operation resolves to a schema, and the failing list is named.
  - Every `bodySchemaName` exists in `@api/schemas`, with a canary of more than 40 body-bearing routes so the check can't pass vacuously.
  - `resolveRequestSchema('PATCH', '/account')` returns `UpdateAccountBody`, and the `GET` returns `undefined`.
  - No duplicate method and pattern rows. This is the regression of webhooks rows registered twice.
  - Per-operation `it.each` checks: each operation resolves to its expected schema, does not claim a `/deeper` path, does not claim a `/prefixed` path, and (for parameterised routes) requires a non-empty id segment, so a trailing slash is not matched.
- A further describe block follows the first one. It covers "every operation the app actually calls resolves correctly", using the import scan.

## Relationships
- **`tests/support/stub.ts`**: provides `asStub`, used in `schemaByName` to treat the `@api/schemas` namespace as an indexable record.
- **`src/modules/locales/tests/use-dictionary-aggregation.spec.ts`**: no direct import is visible here. The header's `requires-module: account, notes, locales` marker ties this spec to the locales module being enabled.
- Production code under test: `@/infrastructure/http/response-schema-map` (`loadResponseSchemas`, `resolveRequestSchema`, `resolveResponseSchema`), `@/kernel/registry` (`collectModuleResponseSchemas`), `@/modules` (`enabledModules`), and the generated `@api/routes` and `@api/schemas`.

## Notes
- Assertions are generated from the spec and the generated table, not hand-copied mirrors, so they can't drift from the code under test. There is no exclusion list for operations the client doesn't call, because rows are claimed for every operation by construction.
- The spec and `src/` are read from disk using `process.cwd()` as the project root, because `import.meta.url` isn't a file URL after the jsdom transform.
- The import scan mirrors the one in `tests/cross-cutting/module-coupling.spec.ts`.
- The first `it.each` family keeps titles as plain strings for heap reasons. Don't pass schema objects into table rows.
