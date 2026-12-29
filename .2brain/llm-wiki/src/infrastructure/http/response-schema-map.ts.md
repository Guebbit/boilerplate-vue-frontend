---
source: src/infrastructure/http/response-schema-map.ts
source_sha256: b78158303ec517ad2df36b667a6f073612b42f5b7baa8fdbdbdbb3050785e511
context_sha256: d2282c7ef3a022b4820718e2fa8a550bee45320fced5caffa19391b66989ecb0
generated_at: 2026-12-29T05:07:38.128273+00:00
model: claude-code:claude-sonnet-5-5
---

# src/infrastructure/http/response-schema-map.ts

## Purpose
Builds the rows that map an HTTP method and URL pattern to the Zod schemas for that operation's response (and optionally its request body). `orvalMutator` call sites don't know which operation they serve, so these rows let a live contract violation be caught at runtime. The method, pattern and schema name come from the generated `@api/routes` (`ROUTES`), which is generated from `openapi.yaml`, so they are never hand-typed. This file resolves the schema itself at runtime. The file is deliberately lazy so the large route table stays out of the app's entry chunk.

## Key elements
- `ResponseSchemaRoute` (interface): one row, with `method` (uppercase), `pattern` (a `RegExp` matched against the pathname), `schema` (`zod.ZodType` for the response) and optional `bodySchema` (for the request body).
- `routesForModules(schemas, ownedBackendModules)`: returns the resolved rows whose backend `x-module` is in the given list, excluding the names in `SESSION_AND_BOOT_SCHEMA_NAMES`. Each module's own `<module>/response-schemas.ts` calls it.
- `buildCoreRouteSchemas(schemas)`: returns the rows no module claims. These are rows with no `module` (such as the `GET /` health probe), rows in `UNCLAIMED_BACKEND_MODULES`, and rows named in `SESSION_AND_BOOT_SCHEMA_NAMES`. It is a function, not a constant, so the file has no static import of the schemas.
- `UNCLAIMED_BACKEND_MODULES` (private): `antibot`, `audit-logs`, `sitemap`. These are backend modules with no owning frontend module.
- `SESSION_AND_BOOT_SCHEMA_NAMES` (private): account/session and locale response schemas, for example `GetAccountResponse`, `RefreshTokenResponse` and `ListLocalesResponse`. They are kept on the core shelf because session handling and i18n boot need them validated before any module is known to be enabled.
- `resolveGeneratedSchema` (private): looks up `schemaName` and `bodySchemaName` as string keys on the `@api/schemas` namespace, using casts to `zod.ZodType`.

## Relationships
- `response-schema-lookup.ts` loads this file only through a dynamic `import()`. Modules' lazy `<module>/response-schemas.ts` files also load it.
- At startup, `src/main.ts` calls `loadResponseSchemas(collectModuleResponseSchemas(enabledModules))` after mount, gated behind `shouldValidateResponses()`. This is how rows reach the lookup, because `infrastructure` cannot import `@/modules`.
- The lookup's `resolveResponseSchema` returns `undefined` when no row matches. The caller then warns in dev.

## Notes
- Do not import this file statically from app start. The entry-chunk-budget spec fails if the route table lands in the first load.
- Every pattern is anchored with `^…$`, so a `[^/]+` segment can't swallow an adjacent literal one. For example, `^/orders/[^/]+$` doesn't match `/orders/abc/invoice`. This is also why registration order doesn't matter. The response-schema-map unit spec checks this.
- A missing row is a maintenance gap, not a fatal error and not evidence that the response is wrong.
- Some modules claim more than one backend `x-module`. `orders` also claims `invoicing`, and `account` also claims `addresses`.
- Anything that uses `orvalMutator` outside the app must register schemas the same way, or it won't match what ships.
