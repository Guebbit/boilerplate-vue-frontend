---
source: src/infrastructure/http/response-schema-lookup.ts
source_sha256: 874f6bfbe050b1f3af7a3aa3fcbb44d0b0a2acfc7f42f60e2f4a915dae57a5ca
context_sha256: 981a36b47f6cf3421d602c88821e72aabbbd90f4e32779664492582414156b11
generated_at: 2026-12-29T05:07:29.293087+00:00
model: claude-code:claude-sonnet-5-5
---

# src/infrastructure/http/response-schema-lookup.ts

## Purpose
Holds the runtime table that maps an HTTP request (method plus pathname) to its zod response schema or request-body schema, and the loader that fills that table after mount. It is split out of `response-schema-map.ts` so the first load carries only the lookup logic. The heavy `@api/schemas` contract (zod included, about 350 KB) and the generated route table are fetched lazily.

## Key elements
- `registerResponseSchemas(rows)`: replaces the module-level `routeSchemas` table with the given rows. It replaces rather than appends, so repeated calls (tests, hot reload) don't double the table. It is mainly exported for tests.
- `loadResponseSchemas(moduleResponseSchemaLoaders)`: the real entry point. It does these steps:
  - Dynamically imports `@api/schemas` and `./response-schema-map.ts`, then builds the core rows with `buildCoreRouteSchemas(schemas)`.
  - Runs every enabled module's lazy row loader and flattens the results.
  - Registers core and module rows together, then sets `schemasReady = true`.
- `isResponseSchemaTableLoading()`: returns `true` until `loadResponseSchemas` has resolved.
- `resolveResponseSchema(method, url)`: returns the route's `schema`, or `undefined` if no route matches.
- `resolveRequestSchema(method, url)`: returns the route's `bodySchema`, or `undefined` if the route is unmapped or takes no JSON body. It uses the same table and matching as `resolveResponseSchema`.
- `findRoute` (private): extracts the pathname with `toPathname`, uppercases the method (a missing method means `GET`), and returns the first row whose `method` equals it and whose `pattern` regex tests true on the pathname.

## Relationships
- `response-schema-map.ts`: imported for the `ResponseSchemaRoute` type only. The one runtime use is a dynamic `import()` inside `loadResponseSchemas` to get `buildCoreRouteSchemas`.
- `url.ts`: supplies `toPathname`, which `findRoute` uses to normalise absolute or relative URLs.
- `validate.ts`: reads `isResponseSchemaTableLoading()` (per the doc comment) so it can skip its "no schema mapped" warning while the table is still loading.
- Other callers named in the comments:
  - `main.ts` calls `loadResponseSchemas` after mount, without awaiting it.
  - `orvalMutator` logs unmapped routes.
  - Each module's `<module>/response-schemas.ts` supplies a loader.

## Notes
- The table is empty until the load resolves. Lookups fail open (`undefined`) during that window, exactly as they do for a genuinely unmapped route. Requests such as the `/locales` GET can fire before the load starts.
- Matching is first-match-wins in row order, using regex tests on the pathname only, so the query string is not part of the match.
- Callers are expected to gate `loadResponseSchemas` behind `shouldValidateResponses()`, so builds that never validate don't download the chunk.
- Module loaders share the single `@api/schemas` chunk through Vite's chunk deduplication.
