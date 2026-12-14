---
source: scripts/contracts/generate-route-table.ts
source_sha256: dcfe4762c2c371054c4321c7b65b28db294a8cc7fadb28547ef87980aa6af0e2
context_sha256: 3e329361d3f0c4b5be7e634db3ce9be5efc4b7f8ac1766f4d0dc9107669589aa
generated_at: 2026-12-14T07:42:50.984229+00:00
model: claude-code:claude-sonnet-5-5
---

# scripts/contracts/generate-route-table.ts

## Purpose
A `tsx` script that reads `openapi.yaml` and writes a generated TypeScript file, at the path given by `--out`. The file holds a route table with one row per operation that has an `operationId`. The table feeds `src/infrastructure/http/response-schema-map.ts` and each module's `<module>/response-schemas.ts`. It deliberately does not import `@api/schemas`. Schema names stay plain strings so the table can be used before the large zod chunk loads, and are resolved against the schemas namespace later.

## Key elements
- **`ROOT` / `INPUT` / `OUTPUT`**: the repo root (derived from `import.meta.url`), `openapi.yaml` at the root, and the `--out` path obtained via `requiredPath('out', ROOT)`.
- **`segmentToPatternSource` / `pathToPatternSource`**: convert an OpenAPI path template into a fully anchored regex source (`^…$`). Each `{param}` becomes `[^/]+`, literal text is regex-escaped, and segments are joined with `\/`.
- **`schemaNameFor`**: returns `PascalCase(operationId) + 'Response'`, following orval's naming rule.
- **`bodySchemaNameFor`**: returns `PascalCase(operationId) + 'Body'` only when the operation declares a JSON request body, otherwise `undefined`.
- **`collectRedirectEnums`**: gathers `x-redirect-query` enums from an operation's responses into `redirectEnums[operationId][param]`.
- **Row building and sorting**: walks every path and HTTP method. Each row records the method, pattern, `paramCount`, schema names, the `x-module` owner and `x-no-refresh`. Rows are sorted by `paramCount` ascending, then pattern, then method.
- **`renderRow` and `output`**: emit the generated file, which contains:
  - the `GeneratedRoute` interface;
  - `ROUTES: GeneratedRoute[]`;
  - `REDIRECT_QUERY_ENUMS` (`as const`).

  The file starts with a "DO NOT EDIT" header naming `npm run gen:api` as the regeneration command.

## Relationships
- Imports `requiredPath` from `scripts/cli.ts` to read and resolve the required `--out` argument.

## Notes
- **Ordering matters.** Anchoring stops matches at different depths from interfering, but not at the same depth. For example, `/products/{id}` also matches `/products/facets`. Because `resolveResponseSchema` uses `find()` and returns the first match, rows with fewer `{param}` segments must come first so the literal route wins. The alphabetical tie-breakers keep regeneration diffs stable.
- Rows without an `operationId` are skipped. `module` is `undefined` when there is no `x-module`.
- `noRefresh` comes from `x-no-refresh`. A 401 on such a route is a real credential failure, so the interceptor does not refresh and replay.
- Patterns are written as regex literals in the output, so `/` is escaped as `\/`.
- The script runs top-level at import time, with no exported functions. It writes the file and logs `✓ Generated <path>`.
