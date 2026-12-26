---
source: tsconfig.app.json
source_sha256: b32993e81b036982d98b10cabd43be843b52bb9a33cd25d20a4bfc899cc8bdc5
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-25T00:03:45.293147+00:00
model: claude-code:claude-sonnet-5-5
---

# tsconfig.app.json

## Purpose
TypeScript project configuration for the application's own source code: the Vue app under `src/` plus the generated API/contract code. It is type-check only (`noEmit`) and deliberately excludes tests, which have their own projects because they need different ambient types (Cypress for e2e, Vitest for unit).

## Key elements
- **`extends`**: the Vue DOM base config from the `@vue/tsconfig` package (`tsconfig.dom.json`).
- **`include`**:
  - `contracts/rest.generated/**/*`
  - `contracts/asyncapi.generated.ts`
  - `contracts/permission-vocabulary.generated.ts`
  - `src/**/*` and `src/**/*.vue`
- **`exclude`**: `src/modules/*/tests/**`.
- **Compiler options**:
  - `target` is `ESNext`.
  - `lib` is `ESNext` and `DOM`.
  - `strict` is on.
  - `composite` is on and `noEmit` is on.
  - `tsBuildInfoFile` is `./node_modules/.tmp/tsconfig.app.tsbuildinfo`.
  - `types` is `["vite/client"]` only.
- **Path aliases (`paths`)**:
  - `@/*` maps to `./src/*`.
  - `@types` maps to `./src/types`.
  - `@api` maps to `contracts/rest.generated/index`.
  - `@api/schemas` maps to `schemas.zod`.
  - `@api/error-codes`, `@api/routes` and `@api/upload-types` map to the matching files in `contracts/rest.generated/`.
  - `@api/permission-vocabulary` maps to `contracts/permission-vocabulary.generated`.

## Relationships
No graph neighbors are listed. In the file itself:
- It extends the `@vue/tsconfig` base config package.
- It points at the generated `contracts/` outputs and at `src/`.
- Its comments refer to separate e2e and unit-test projects, but those config files are not named here.

## Notes
- The `@api*` aliases exist so module stores, which import from different folder depths, don't use relative paths. If the generated client moves, only the alias entries need to change.
- Tests are excluded both by `src/modules/*/tests/**` and because the `types` list contains only `vite/client`. Cypress and Vitest globals are not available in this project.
- `composite` is enabled together with `noEmit`, and the build info file is written under `node_modules/`.
- The file contains `//` comments, so it is JSONC.
