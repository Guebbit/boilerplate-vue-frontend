---
source: tsconfig.app.json
generated_at: 2026-12-19T04:50:15.129899+00:00
model: claude-code:claude-sonnet-5-5
---

# tsconfig.app.json

## Purpose
TypeScript project configuration for the application code: the Vue app under `src/` plus the generated API/contract files. It is type-check only (`noEmit`) and deliberately excludes test support code, which belongs to separate Cypress and Vitest projects with their own ambient types.

## Key elements
- **`extends`**: the Vue DOM base config from the external `@vue/tsconfig` package.
- **`include`**: `contracts/rest.generated/**/*`, `contracts/asyncapi.generated.ts`, `contracts/permission-vocabulary.generated.ts`, `src/**/*`, `src/**/*.vue`.
- **`exclude`**: `src/modules/*/tests/**`.
- **Compiler options**: `target: ESNext`, `lib: ["ESNext", "DOM"]`, `strict`, `composite`, `noEmit`. `tsBuildInfoFile` is `./node_modules/.tmp/tsconfig.app.tsbuildinfo`. `types` is limited to `vite/client`.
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
No graph neighbors are listed. It refers by path to the generated `contracts/` files and to `src/`. It extends the external `@vue/tsconfig` package.

## Notes
- The `@api*` aliases are the single place that locates the generated client and its Zod schemas. Per the file's comments, modules import them from different folder depths, so relocating the generated output only needs a change in `paths`.
- The `paths` aliases only affect type resolution. Whether the bundler or test runner resolves them the same way depends on their own configuration, which this file doesn't show.
- `composite: true` is combined with `noEmit` and a build-info file kept in a temporary location.
- Tests under `src/modules/*/tests/**` are excluded from this project.
