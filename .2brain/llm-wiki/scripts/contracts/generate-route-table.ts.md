---
source: scripts/contracts/generate-route-table.ts
source_sha256: 0a8771b4eb6c694d8baba2a5c16175e36f8e39a915335b95b7d4db46e3346339
context_sha256: 3e329361d3f0c4b5be7e634db3ce9be5efc4b7f8ac1766f4d0dc9107669589aa
generated_at: 2026-12-29T05:47:16.969069+00:00
model: claude-code:claude-sonnet-5-5
---

# scripts/contracts/generate-route-table.ts

## Purpose
A `tsx` script that reads the bundled `openapi.yaml` at the repo root and generates a route table of one row per operation that has an `operationId`. Each row holds the HTTP method, an anchored URL regex, the response-schema export name, the JSON request-body schema name, and the `x-module` owner. A second file, `route-hints.ts`, is generated beside the table. The table deliberately does not import `@api/schemas` (about 350 KB of zod), so specs and scripts can read it cheaply. `schemaName` stays a plain string, and `response-schema-map.ts` resolves it later.

## Key elements
- **`OUTPUT` / `HINTS_OUTPUT`**: `OUTPUT` comes from the required `--out` argument, via `requiredPath` in `../cli`. `HINTS_OUTPUT` is `route-hints.ts` in the same directory.
- **`pathToPatternSource` / `segmentToPatternSource`**: Turn an OpenAPI path template into a fully anchored (`^…$`) regex source. Each `{param}` becomes `[^/]+`, literal text is regex-escaped, and segments are joined with an escaped `\/`.
- **`schemaNameFor`**: Returns `PascalCase(operationId) + 'Response'`, which follows orval's naming rule.
- **`bodySchemaNameFor`**: Returns `PascalCase(operationId) + 'Body'`, but only when the operation declares a JSON request body. Otherwise it returns `undefined`.
- **`collectRedirectEnums`**: Gathers `x-redirect-query` enums from an operation's responses into `redirectEnums`, keyed by operationId and then by query parameter.
- **Row building and sorting**: The script walks every path and every method in `OPERATION_METHODS`, then sorts rows by `paramCount` ascending, then pattern, then method.
- **`renderRow`, `table`, `hints`**: Render the output text. `table` exports the `GeneratedRoute` interface and the `ROUTES` array. `hints` exports `NO_REFRESH_ROUTES` (operations marked `x-no-refresh`) and `REDIRECT_QUERY_ENUMS`.

## Relationships
- It imports `requiredPath` from `scripts/cli.ts` to resolve the `--out` argument against the repo root.
- Its output is consumed by `infrastructure/http/response-schema-map.ts` and by each module's `response-schemas.ts`.
- The header says `generate-operation-modules.ts` reads the same `x-module` source, and that the backend's `openapi-bundle.ts` produces it.
- The banner names `npm run gen:api` as the way to regenerate the files.

## Notes
- Sort order matters. A `{param}` pattern and a literal sibling at the same depth, such as `/products/{id}` and `/products/facets`, both match the same URL. Resolution takes the first match, so rows with fewer `{param}` segments must come first. The remaining ordering is alphabetical, which keeps diffs stable.
- Anchoring prevents matches across different depths only. It does not prevent them at the same depth.
- `route-hints.ts` is separate from the table because it is small and needed in the first load. The table grows with each operation and loads after mount.
- Both files begin with a "DO NOT EDIT" banner. The script runs at module top level and writes both files as soon as it executes.
- The path-to-regex step escapes literal text, and it joins segments with `\/` so that an unescaped `/` cannot end the regex literal in the generated text.
- Operations with no `operationId` are skipped.
