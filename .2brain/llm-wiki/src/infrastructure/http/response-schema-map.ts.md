---
source: src/infrastructure/http/response-schema-map.ts
source_sha256: 4379017419d152f61b46856fcc5a27040575106d4ffe268ba4bffb13578f3074
context_sha256: 9a1898167b2e99a0bee523a2a0c157d0afdc7f35422bc61a369a51816afb7820
generated_at: 2026-12-14T09:58:32.265550+00:00
model: claude-code:claude-sonnet-5-5
---

# src/infrastructure/http/response-schema-map.ts

## Purpose

A runtime route table that maps HTTP method plus URL pattern to the Zod schema validating that endpoint's response (and, optionally, its JSON request body). It lets `orvalMutator` find the right schema without knowing which operation it serves. Rows are loaded lazily through `loadResponseSchemas`, never through a static import of `@api/schemas`. This keeps the ~350 KB Zod contract in its own chunk instead of every entry bundle.

## Key elements

- `ResponseSchemaRoute` – row shape: `method` (uppercase), `pattern` (anchored `RegExp` tested against the pathname), `schema` (response `zod.ZodType`), and optional `bodySchema` (request body).
- `routesForModules(schemas, ownedBackendModules)` – returns the generated `ROUTES` whose `x-module` is in the given list, minus the names in `SESSION_AND_BOOT_SCHEMA_NAMES`. Each module's own `response-schemas.ts` calls it.
- `loadResponseSchemas(moduleLoaders)` – the only place `@api/schemas` is dynamically imported. It builds the core rows, runs every module loader, calls `registerResponseSchemas` with the combined rows, and then sets `schemasReady`.
- `registerResponseSchemas(rows)` – replaces the whole table (it does not append). It is mainly exported for tests.
- `isResponseSchemaTableLoading()` – `true` until `loadResponseSchemas` has finished.
- `resolveResponseSchema(method, url)` – returns the response schema, or `undefined` if no row matches.
- `resolveRequestSchema(method, url)` – returns the request-body schema, or `undefined` if no row matches or the route has no body.
- Internal helpers:
  - `UNCLAIMED_BACKEND_MODULES` – `antibot`, `audit-logs` and `sitemap`.
  - `SESSION_AND_BOOT_SCHEMA_NAMES` – account, session and locale schemas that must stay on the core shelf.
  - `buildCoreRouteSchemas` – selects the rows no module claims.
  - `resolveGeneratedSchema` – turns a generated route's schema-name strings into real schemas.
  - `findRoute` – the lookup behind both resolvers.

## Relationships

- `src/infrastructure/http/url.ts` – `findRoute` calls `toPathname(url)` to get the pathname that patterns are matched against.
- `src/infrastructure/http/validate.ts` – the file's own comments say `validate.ts` reads `isResponseSchemaTableLoading()` to skip its "no schema mapped" warning while the table is still loading. The same comments name `validateResponseAgainstContract` as the code that can reach this table before loading finishes.

## Notes

- Method, pattern and schema name come from `openapi.yaml` through the route-table generator. Only the lookup of the schema by name happens here, at runtime.
- Patterns are anchored with `^…$`, so registration order does not matter. `[^/]+` cannot swallow a neighbouring literal segment.
- The lookup fails open. An unmapped route, or any request made before loading finishes, yields `undefined`, and the caller warns in dev.
- `infrastructure` cannot import `@/modules`, so module rows arrive by registration. The file's comments say `src/main.ts` calls `loadResponseSchemas(collectModuleResponseSchemas(enabledModules))` after mount, gated by `shouldValidateResponses()`. Code that uses `orvalMutator` outside the app must also call `loadResponseSchemas`.
- Each module's `<module>/response-schemas.ts` contributes its rows through `routesForModules`.
- A missing `method` is treated as `GET`.
- `routeSchemas` is module-level mutable state. Calling `registerResponseSchemas` replaces it rather than appending.
- `resolveGeneratedSchema` uses unchecked casts into the `schemas` namespace, so a wrong `schemaName` would yield `undefined` at runtime rather than a type error.
