---
source: src/infrastructure/http/response-schema-map.ts
source_sha256: 1d1cd276383be5889ae83eafc9c97b6432be9d336f59dfa1b1f1ba2722e0c3fa
context_sha256: 9a1898167b2e99a0bee523a2a0c157d0afdc7f35422bc61a369a51816afb7820
generated_at: 2026-12-24T23:30:28.058016+00:00
model: claude-code:claude-sonnet-5-5
---

# src/infrastructure/http/response-schema-map.ts

## Purpose
A route table that maps request method plus URL pattern to the Zod schema that validates the response. It can also map to a request-body schema. Rows are matched by anchored regex against the request's pathname. Both core and module rows are loaded through `loadResponseSchemas`, which uses a dynamic `import('@api/schemas')`. This keeps the ~350 KB Zod contract in its own lazy chunk instead of in every entry bundle. The method, pattern and schema name come from the generated `ROUTES` (`@api/routes`), so they are not hand-typed.

## Key elements
- `ResponseSchemaRoute` is the row shape. It has `method` (uppercase), `pattern` (`RegExp`), `schema` (response `zod.ZodType`) and an optional `bodySchema` (request body).
- `routesForModules(schemas, ownedBackendModules)` returns the rows whose backend `x-module` is in the given list. It skips the names in `SESSION_AND_BOOT_SCHEMA_NAMES`.
- `loadResponseSchemas(moduleLoaders)` is the main entry point.
  - It dynamically imports `@api/schemas` and builds the core rows.
  - It runs every module loader.
  - It installs the combined rows through `registerResponseSchemas`, then sets `schemasReady`.
- `registerResponseSchemas(rows)` replaces the table rather than appending to it. It is mainly exported for tests.
- `isResponseSchemaTableLoading()` returns `true` until `loadResponseSchemas` has resolved.
- `resolveResponseSchema(method, url)` returns the response schema for a request, or `undefined`.
- `resolveRequestSchema(method, url)` returns the request-body schema from the same table and match. Only its signature start is visible in the provided content.
- Private helpers:
  - `resolveGeneratedSchema` turns a generated row's schema-name strings into real schemas using two casts.
  - `buildCoreRouteSchemas` selects the core rows.
  - `findRoute` does the lookup. A missing method is treated as GET, and the method is uppercased.
- Core-row sets:
  - `UNCLAIMED_BACKEND_MODULES` is `antibot`, `audit-logs`, `personal-tokens` and `sitemap`.
  - `SESSION_AND_BOOT_SCHEMA_NAMES` lists account, abilities, refresh-token, logout-all and locale schemas. They are validated before any module is known to be enabled.

## Relationships
- `src/infrastructure/http/url.ts`: `findRoute` uses `toPathname` to turn the request URL (absolute or relative) into the pathname that patterns are tested against.
- `src/infrastructure/http/validate.ts`: per the doc comments, `validateResponseAgainstContract` lives there. It reads `isResponseSchemaTableLoading()` to skip its "no schema mapped" warning while the table is still loading.

## Notes
- `infrastructure` cannot import `@/modules`, so module rows arrive by registration rather than import. Anything that uses `orvalMutator` outside the app must call `loadResponseSchemas` too, or it runs without validation.
- Until the load resolves, the table is empty. Lookups return `undefined` ("fail open"), and a missing row is treated as a maintenance gap, not a failure. The caller warns in dev.
- Every pattern is anchored with `^…$`, so registration order does not matter, and `[^/]+` segments cannot swallow adjacent literal segments.
- `orders` also claims backend `invoicing`, and `account` also claims backend `addresses`.
- The file's header comment says the method, pattern and schema name are generated from `openapi.yaml`. It names `scripts/contracts/generate-route-table.ts` and `npm run gen:api` as the generator.
- `loadResponseSchemas` is called from `src/main.ts` after mount, gated behind `shouldValidateResponses()`. Each module contributes rows from its own `response-schemas.ts` through `routesForModules`.
- The Zod schema is looked up by a generated string key. Because not every export of the schemas namespace is a schema, the lookup relies on casts. The compiler does not check that the key exists.
