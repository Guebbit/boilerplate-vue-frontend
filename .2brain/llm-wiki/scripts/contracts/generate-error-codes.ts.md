---
source: scripts/contracts/generate-error-codes.ts
source_sha256: 89c49eb8b40d191f413c2b9aff28cbd7897abcbd798fd785191df2431562c176
context_sha256: 3e329361d3f0c4b5be7e634db3ce9be5efc4b7f8ac1766f4d0dc9107669589aa
generated_at: 2026-12-14T09:29:51.552896+00:00
model: claude-code:claude-sonnet-5-5
---

# scripts/contracts/generate-error-codes.ts

## Purpose
A `tsx` script that reads the `x-error-codes` extension from the bundled `openapi.yaml` and generates a TypeScript file (written to the path given by `--out`). The generated file holds an `ERROR_CODES` constants object and an `ErrorCode` union type. Call sites can write `ERROR_CODES.CART_EMPTY` instead of retyping the string, and the compiler catches typos and removed codes. The script is shared, byte-identical, between a pair of repos (backend and frontend). Both read the same `openapi.yaml`.

## Key elements
- `ErrorCodeEntry` / `OpenApiDocument`: minimal types for the slice of the OpenAPI document that is read (`status`, `description`, and the optional `x-error-codes` map).
- `ROOT`, `INPUT`: repo root, resolved via `import.meta.url` because the script runs as ESM. `INPUT` is `<root>/openapi.yaml`.
- `OUTPUT`: the target path, taken from the required `--out` argument via `requiredPath('out', ROOT)`.
- `document` / `errorCodes`: the parsed YAML (using the `yaml` package). A missing `x-error-codes` is treated as an empty object.
- `codes`: the code names, sorted so the generated output stays stable between runs.
- `renderRow(code)`: emits one `"CODE": "CODE",` property. A JSDoc line above it reads `/** <status> — <description> */`, so the meaning shows on hover. It looks the entry up with a guarded own-property check and falls back to status `0` and an empty description.
- `output`: the full file text. It has a "Code generated … DO NOT EDIT" header, `export const ERROR_CODES = {...} as const`, and `export type ErrorCode = (typeof ERROR_CODES)[keyof typeof ERROR_CODES]`.
- The script runs at module top level. It writes the file with `writeFileSync` and logs `✓ Generated <path>`.

Usage: `tsx scripts/contracts/generate-error-codes.ts --out <path>`

## Relationships
- `scripts/cli.ts`: supplies `requiredPath`, which parses and resolves the `--out` argument.
- The generated file's header names `npm run gen:api` as the regeneration command.

## Notes
- The output is deliberately a constants object, not a Zod `z.enum(...)`. In the contract, `errors[].code` stays an `enum`-free `type: string` (Zalando guideline #112), so adding a code is not a breaking change. Nothing generated here rejects a code the contract does not yet know about, so `ErrorCode` is not exhaustive at the type level.
- `x-error-codes` is collected once, in the backend's bundler, from each module's own fragment. It reaches the frontend through the shared `openapi.yaml`.
- Because the script is shared byte-for-byte across both repos, changes must stay compatible with both.
- The fallback to `0` and `''` is defensive, since every code comes from `Object.keys(errorCodes)`.
