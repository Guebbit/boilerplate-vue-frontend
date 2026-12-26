---
source: tsconfig.app.json
source_sha256: b32993e81b036982d98b10cabd43be843b52bb9a33cd25d20a4bfc899cc8bdc5
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-24T23:34:28.842724+00:00
model: claude-code:claude-sonnet-5-5
---

# tsconfig.app.json

## Purpose
TypeScript project configuration for the application code: the Vue source in `src/` plus the generated API/contract files. It extends the Vue DOM base config and is type-check only (`noEmit`). Tests are deliberately left out because they need their own ambient types (Cypress for e2e, Vitest for unit) and belong to separate projects.

## Key elements
- **`extends`**: the `@vue/tsconfig` package's `tsconfig.dom.json` base config.
- **`include`**:
  - `contracts/rest.generated/**/*`
  - `contracts/asyncapi.generated.ts`
  - `contracts/permission-vocabulary.generated.ts`
  - `src/**/*` and `src/**/*.vue`
- **`exclude`**: `src/modules/*/tests/**`.
- **Compiler options**:
  - `target: ESNext`
  - `lib: ["ESNext", "DOM"]`
  - `strict: true`
  - `composite: true`
  - `noEmit: true`
  - `tsBuildInfoFile` set to `./node_modules/.tmp/tsconfig.app.tsbuildinfo`
  - `types: ["vite/client"]`
- **`paths` aliases**:
  - `@/*` maps to `./src/*`.
  - `@types` maps to `./src/types`.
  - `@api` maps to `contracts/rest.generated/index`.
  - `@api/schemas` maps to `schemas.zod`.
  - `@api/error-codes` maps to `error-codes`.
  - `@api/routes` maps to `routes`.
  - `@api/upload-types` maps to `upload-types`.
  - `@api/permission-vocabulary` maps to `contracts/permission-vocabulary.generated`.

## Relationships
No graph neighbors are listed. The file refers to these things by path or name:
- The generated files under `contracts/`.
- `src/` and the per-module `tests/` folders it excludes.
- The `@vue/tsconfig` base config.
- The `vite/client` types.

## Notes
- The `@api/*` aliases keep the generated client reachable from any module depth. Per the file's comments, moving the generated output later only requires editing the alias entries here.
- The file contains `//` comments, so it relies on JSONC parsing, which TypeScript supports.
- `composite` together with `noEmit` writes only the build-info file, to the `tsBuildInfoFile` path under `node_modules`.
