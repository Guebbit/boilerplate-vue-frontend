---
source: scripts/contracts/generate-route-table.ts
source_sha256: dcfe4762c2c371054c4321c7b65b28db294a8cc7fadb28547ef87980aa6af0e2
context_sha256: 3e329361d3f0c4b5be7e634db3ce9be5efc4b7f8ac1766f4d0dc9107669589aa
generated_at: 2026-12-14T09:30:36.589799+00:00
model: claude-code:claude-sonnet-5-5
---

# scripts/contracts/generate-route-table.ts

## Purpose

A `tsx` script that reads `openapi.yaml` and emits a TypeScript file containing the response-schema route table: one row per operation with an `operationId`. Each row gives the HTTP method, an anchored URL regex, the `@api/schemas` export names for the response and JSON-request bodies, the `x-module` owner, and a `noRefresh` flag. It also emits a `REDIRECT_QUERY_ENUMS` map. According to the file's header, the table is used by `src/infrastructure/http/response-schema-map.ts` and by each module's own `response-schemas.ts`. It never imports `@api/schemas`. `schemaName` stays a bare string so the table can load before the large zod chunk does.

## Key elements

- **`ROOT` / `INPUT` / `OUTPUT`**: the repo root, `openapi.yaml` at the root, and the `--out` path. `OUTPUT` comes from `requiredPath('out', ROOT)`.
- **`OPERATION_METHODS`**: the HTTP methods checked on each path item.
- **`segmentToPatternSource` / `pathToPatternSource`**: convert an OpenAPI path template into regex source.
  - Each `{param}` becomes `[^/]+`, and the literal text around it is regex-escaped.
  - Segments are joined with `\/`, and the whole pattern is anchored `^…$`.
- **`schemaNameFor`**: returns `PascalCase(operationId) + 'Response'`, following orval's naming rule.
- **`bodySchemaNameFor`**: returns `PascalCase(operationId) + 'Body'` only if the operation declares a JSON request body. It returns `undefined` for multipart-only or bodyless operations.
- **`collectRedirectEnums`**: gathers `x-redirect-query` enums from an operation's responses into `redirectEnums[operationId][param]`.
- **`rows` loop and sort**: walks every path and method, builds `Row` objects (including `paramCount`, `x-module`, and `x-no-refresh === true`), then sorts them.
- **`renderRow` / `output`**: render each row as a TS object literal and assemble the generated file text.
- **Generated exports**: the `GeneratedRoute` interface, `ROUTES: GeneratedRoute[]`, and `REDIRECT_QUERY_ENUMS`, which is `as const`.

## Relationships

- Imports `requiredPath` from `scripts/cli.ts` to resolve the required `--out` argument.

## Notes

- **Sort order matters.** `ROUTES` is sorted by `paramCount` ascending, then by `patternSource`, then by `method`. Anchoring only prevents matches at different depths. At the same depth, `/products/{id}` also matches `/products/facets`, and the consumer's `find()` takes the first match. Fewer-param rows must therefore come first so the literal route wins. The alphabetical tie-breakers keep regeneration diffs stable.
- **Path-param names are ignored.** Matching is per segment only.
- **Slashes are escaped as `\/`.** An unescaped `/` would end the regex literal in the generated text.
- **Operations without an `operationId` are skipped.** Such operations get neither a row nor redirect enums.
- **The script runs on import.** It does its work at module top level, with no exported functions, and writes the file at the end. It then logs `✓ Generated <path>`.
- **The output is marked "DO NOT EDIT".** Its header names `npm run gen:api` as the regeneration command. Change this script or `openapi.yaml` instead.
- **`module` can be `undefined`.** This applies to the few system endpoints that no module owns.
