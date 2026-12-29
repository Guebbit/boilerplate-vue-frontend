---
source: src/infrastructure/http/response-schema-map.ts
source_sha256: b78158303ec517ad2df36b667a6f073612b42f5b7baa8fdbdbdbb3050785e511
context_sha256: d2282c7ef3a022b4820718e2fa8a550bee45320fced5caffa19391b66989ecb0
generated_at: 2026-12-29T05:52:06.714077+00:00
model: claude-code:claude-sonnet-5-5
---

# src/infrastructure/http/response-schema-map.ts

## Purpose
Builds the rows that map an HTTP method and URL pattern to the Zod schemas for that operation's response, and for its request body when it has one. The mutator (`orvalMutator`) uses them to catch live contract violations without knowing which operation it serves. The rows come from the generated `ROUTES` table (`@api/routes`), which is produced from `openapi.yaml`. The method, pattern and schema name are never hand-typed, so they can't drift from the contract. The file is deliberately lazy: a static import from app start would pull the whole table into every first load, and the entry-chunk-budget spec fails on that.

## Key elements
- `ResponseSchemaRoute` is the row type. It has `method` (uppercase), `pattern` (a `RegExp` matched against the pathname), `schema` (the response schema) and an optional `bodySchema` (the request body schema).
- `routesForModules(schemas, ownedBackendModules)` returns the rows whose backend `x-module` is in the given list. It leaves out any row whose schema name is in `SESSION_AND_BOOT_SCHEMA_NAMES`. Each module's own `<module>/response-schemas.ts` calls it.
- `buildCoreRouteSchemas(schemas)` returns the rows no module claims. These are rows with no `module` (such as the `GET /` health probe), rows whose module is in `UNCLAIMED_BACKEND_MODULES`, and rows named in `SESSION_AND_BOOT_SCHEMA_NAMES`.
- `UNCLAIMED_BACKEND_MODULES` (private) lists `antibot`, `audit-logs` and `sitemap`, backend modules with no owning frontend module.
- `SESSION_AND_BOOT_SCHEMA_NAMES` (private) lists the schemas that must be validated before any module is known to be enabled: account, abilities, refresh-token, logout-all, and the locales and i18n responses.
- `resolveGeneratedSchema` (private) looks up `schemaName` and `bodySchemaName` in the loaded `@api/schemas` namespace, using casts to `zod.ZodType`.

## Relationships
- `response-schema-lookup.ts` loads this file through a dynamic `import()`. It is one of only two kinds of loader, the other being the modules' own lazy `<module>/response-schemas.ts` files.
- `resolveResponseSchema` is mentioned in the docs as returning `undefined` for a missing row, and the caller warns in dev. It is not defined in this file.
- `infrastructure` can't import `@/modules`, so rows arrive by registration. `src/main.ts` calls `loadResponseSchemas(collectModuleResponseSchemas(enabledModules))` after mount, gated behind `shouldValidateResponses()`.

## Notes
- Don't import this file statically from app start.
- Anything that exercises `orvalMutator` outside the app must register the same rows, or it tests behavior the shipped app doesn't have.
- Every pattern is anchored `^…$`. That stops a `[^/]+` segment from absorbing a neighbouring literal segment, so `^/orders/[^/]+$` doesn't match `/orders/abc/invoice`. It also means registration order doesn't matter. The response-schema-map unit spec checks this.
- A missing row is a maintenance gap, not a fatal error.
- Some modules claim more than one backend `x-module`: `orders` also claims `invoicing`, and `account` also claims `addresses`.
- `GET /audit` and `GET /account/consultations` stay in the core set until a module claims them.
- The generated table comes from `scripts/contracts/generate-route-table.ts` through `contracts/rest.generated/routes.ts` and `npm run gen:api`.
