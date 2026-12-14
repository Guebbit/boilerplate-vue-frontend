---
source: src/infrastructure/http/response-schema-map.ts
source_sha256: 4379017419d152f61b46856fcc5a27040575106d4ffe268ba4bffb13578f3074
context_sha256: 9a1898167b2e99a0bee523a2a0c157d0afdc7f35422bc61a369a51816afb7820
generated_at: 2026-12-14T08:10:34.505840+00:00
model: claude-code:claude-sonnet-5-5
---

# src/infrastructure/http/response-schema-map.ts

## Purpose
A route table that maps HTTP method + URL pattern to the Zod schemas for a response (and, optionally, a request body). It lets `orvalMutator` validate live responses against the contract without knowing which operation issued the call. Rows come from the generated `ROUTES` (`@api/routes`) and are resolved lazily against `@api/schemas`. That keeps the ~350 KB Zod contract in its own chunk instead of in every entry bundle.

## Key elements
- `ResponseSchemaRoute` — a row: `method` (uppercase), `pattern` (RegExp tested against the pathname), `schema` (response), and optional `bodySchema` (request body).
- `routesForModules(schemas, ownedBackendModules)` — returns the resolved rows whose backend `x-module` is in the given list. It skips any schema name in `SESSION_AND_BOOT_SCHEMA_NAMES`. Each module's own `<module>/response-schemas.ts` calls it.
- `loadResponseSchemas(moduleLoaders)` — the only place `@api/schemas` is dynamically imported. It builds the core rows, runs every module loader, registers the combined rows, and then sets the ready flag.
- `registerResponseSchemas(rows)` — replaces the whole table rather than appending. Exported mainly for tests.
- `isResponseSchemaTableLoading()` — returns `true` until `loadResponseSchemas` has resolved.
- `resolveResponseSchema(method, url)` — returns the response schema, or `undefined` if there is no match.
- `resolveRequestSchema(method, url)` — returns the JSON body schema, or `undefined` if there is no match or the route takes no body.
- Internal:
  - `UNCLAIMED_BACKEND_MODULES` — `antibot`, `audit-logs` and `sitemap`.
  - `SESSION_AND_BOOT_SCHEMA_NAMES` — account/session and locale schemas that must be validated before any module is known to be enabled.
  - `buildCoreRouteSchemas` — builds the rows that no module claims. These are rows with no module, rows in `UNCLAIMED_BACKEND_MODULES`, and rows named in `SESSION_AND_BOOT_SCHEMA_NAMES`.
  - `resolveGeneratedSchema` — turns a generated row into a `ResponseSchemaRoute` by looking up its schema names on the schemas namespace.
  - `findRoute` — matches the uppercased method (default `GET`) and the pathname.

## Relationships
- `url.ts` — `findRoute` calls `toPathname(url)` so patterns are tested against the pathname only.
- `validate.ts` — per the doc comments, this file's lookups serve `validateResponseAgainstContract`. It reads `isResponseSchemaTableLoading()` to skip its "no schema mapped" warning until the table is in place.

## Notes
- `infrastructure` cannot import `@/modules`, so rows arrive by registration rather than by import. The doc comments say `src/main.ts` calls `loadResponseSchemas(collectModuleResponseSchemas(enabledModules))` after mount, and module manifests contribute rows through `routesForModules`. Any code that uses `orvalMutator` outside the app must also call the loader, or validation runs against an empty table.
- The table is empty until the load resolves, and unmapped routes fail open. A missing row returns `undefined`, and the caller only warns in dev.
- Patterns are anchored `^…$`, so registration order doesn't matter. `^/orders/[^/]+$` cannot match `/orders/abc/invoice`.
- Method, pattern and schema name are generated from `openapi.yaml` (`gen:api`). Only the lookup of the actual schema object happens here, at runtime.
- `resolveGeneratedSchema` casts the schemas namespace to a string-indexed record, because not every export is a schema. A wrong generated name would therefore not be caught by the compiler.
- Loading is gated behind `shouldValidateResponses()` in the caller. This file does not check it.
