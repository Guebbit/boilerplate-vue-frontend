---
source: src/infrastructure/http/response-schema-lookup.ts
source_sha256: 874f6bfbe050b1f3af7a3aa3fcbb44d0b0a2acfc7f42f60e2f4a915dae57a5ca
context_sha256: 981a36b47f6cf3421d602c88821e72aabbbd90f4e32779664492582414156b11
generated_at: 2026-12-29T05:51:57.042214+00:00
model: claude-code:claude-sonnet-5-5
---

# src/infrastructure/http/response-schema-lookup.ts

## Purpose
Holds the runtime table that maps an HTTP request (method + pathname) to its Zod response schema, and the loader that fills the table after mount. It keeps `@api/schemas` and zod (~350 KB) out of the first load. The route rows and generated table live in `response-schema-map.ts`, which this file imports for types only.

## Key elements
- `registerResponseSchemas(rows)`: replaces the whole module-level `routeSchemas` table. It replaces rather than appends, so repeat calls (tests, hot reload) don't double the table. Mainly exported for tests.
- `loadResponseSchemas(moduleResponseSchemaLoaders)`: the real entry point. It dynamically imports `@api/schemas` and `./response-schema-map.ts`, builds the core rows with `buildCoreRouteSchemas`, and runs every module loader. It then registers core and module rows together and sets `schemasReady = true`. Callers should gate it behind `shouldValidateResponses()`.
- `isResponseSchemaTableLoading()`: returns `true` until `loadResponseSchemas` has resolved.
- `resolveResponseSchema(method, url)`: returns the response `ZodType` for a request, or `undefined` if the route is unmapped.
- `resolveRequestSchema(method, url)`: returns the route's JSON `bodySchema`, or `undefined` if the route is unmapped or has no JSON body. It uses the same table and match as `resolveResponseSchema`.
- `findRoute` (private): uppercases the method (a missing method reads as GET) and takes the pathname via `toPathname`. It returns the first row whose `method` equals that and whose `pattern` regex matches the pathname.

## Relationships
- `response-schema-map.ts`: supplies the `ResponseSchemaRoute` type (type-only import) and, loaded dynamically, `buildCoreRouteSchemas`.
- `url.ts`: `toPathname` normalizes the request URL (absolute or relative) before matching.
- `validate.ts`: reads `isResponseSchemaTableLoading()` to skip its "no schema mapped" warning until the table is in place. The comments also place `validateResponseAgainstContract` and `orvalMutator` as callers of the lookup functions.
- Per the comments, `main.ts` calls `loadResponseSchemas` after mount without awaiting it. Each module's `<module>/response-schemas.ts` supplies a lazy loader (collected via `collectModuleResponseSchemas`).

## Notes
- The table starts empty, so lookups fail open (`undefined`) until loading finishes. This is the same result as for a genuinely unmapped route, which is why the separate readiness flag exists.
- Matching is first-match-wins over the array order, using regex tests on the pathname only (no query string).
- The module's state is `routeSchemas` and `schemasReady`. `registerResponseSchemas` does not set `schemasReady`; only `loadResponseSchemas` does.
