---
source: scripts/contracts/generate-error-codes.ts
source_sha256: 89c49eb8b40d191f413c2b9aff28cbd7897abcbd798fd785191df2431562c176
context_sha256: 3e329361d3f0c4b5be7e634db3ce9be5efc4b7f8ac1766f4d0dc9107669589aa
generated_at: 2026-12-14T07:42:06.855018+00:00
model: claude-code:claude-sonnet-5-5
---

# scripts/contracts/generate-error-codes.ts

## Purpose
A CLI script that generates a TypeScript file from the `x-error-codes` section of the bundled `openapi.yaml`. The output is a typed constants object (`ERROR_CODES`) plus a derived `ErrorCode` union type. It lets call sites write `ERROR_CODES.CART_EMPTY` instead of retyping strings, so the compiler catches typos and removed codes. The script is shared and byte-identical across a pair of repos, and both read the same `openapi.yaml`.

## Key elements
- `ErrorCodeEntry` / `OpenApiDocument`: minimal interfaces for the part of the OpenAPI document that is read (`status`, `description`, and the optional `x-error-codes` map).
- `ROOT`, `INPUT`: the repo root, derived from `import.meta.url` because the script runs as ESM, and the path to `openapi.yaml`.
- `OUTPUT`: absolute output path from the `--out` flag, via `requiredPath('out', ROOT)`.
- `document` / `errorCodes`: the parsed YAML (using `yaml`'s `parse`) and its `x-error-codes` map. A missing map is treated as empty.
- `codes`: the code names, sorted so the generated file stays stable between runs.
- `renderRow(code)`: renders one `"CODE": "CODE",` property. A JSDoc line above it reads `/** <status> — <description> */`, so the meaning shows on hover. It looks the entry up with `Object.hasOwn` and falls back to status `0` and an empty description.
- `output`: the full generated file text. It has a "DO NOT EDIT" header, `export const ERROR_CODES = {...} as const`, and `export type ErrorCode = (typeof ERROR_CODES)[keyof typeof ERROR_CODES]`. It is written with `writeFileSync`, and the script logs a confirmation.

Usage: `tsx scripts/contracts/generate-error-codes.ts --out <path>`

## Relationships
- `scripts/cli.ts`: provides `requiredPath`, which parses and resolves the required `--out` argument against `ROOT`.

## Notes
- It is intentionally a constants object, not a Zod `z.enum(...)`. `errors[].code` stays an unconstrained `string` in the contract (Zalando guideline #112), so adding a code is not a breaking change. `ErrorCode` is therefore not exhaustive, and nothing rejects unknown codes at runtime.
- `x-error-codes` is collected once in the backend's bundler from each module's fragment. The frontend receives it through the shared `openapi.yaml`.
- The generated header names `npm run gen:api` as the regeneration command.
- The script does its work at module top level, so importing it runs the generation immediately.
- Because the file is shared between repos, any change must stay identical in both.
