---
source: tsconfig.app.json
generated_at: 2026-12-15T05:43:33.787047+00:00
model: claude-code:claude-sonnet-5-5
---

# tsconfig.app.json

## Purpose
TypeScript project config for the application code itself (the Vue app plus the generated API client). It extends the Vue DOM base config and is type-check only (`noEmit`), so it is used for checking, not for producing build output. Test support code is deliberately kept out and belongs to separate projects.

## Key elements
- **`extends`**: the `@vue/tsconfig` package's `tsconfig.dom.json`, the Vue base config for DOM targets.
- **`include`**:
  - `src/**/*` and `src/**/*.vue`.
  - `contracts/rest.generated/**/*`.
  - `contracts/asyncapi.generated.ts`.
  - `contracts/permission-vocabulary.generated.ts`.
- **`exclude`**: `src/modules/*/tests/**`.
- **Compiler options**:
  - `target: ESNext`.
  - `lib: ["ESNext", "DOM"]`.
  - `strict: true`.
  - `composite: true`.
  - `noEmit: true`.
  - `tsBuildInfoFile` set to `./node_modules/.tmp/tsconfig.app.tsbuildinfo`.
  - `types: ["vite/client"]`.
- **`paths` aliases**:
  - `@/*` maps to `./src/*`.
  - `@types` maps to `./src/types`.
  - `@api` maps to `contracts/rest.generated/index`.
  - `@api/schemas` maps to `schemas.zod`.
  - `@api/error-codes`, `@api/routes` and `@api/upload-types` map to the files of the same name under `contracts/rest.generated/`.
  - `@api/permission-vocabulary` maps to `contracts/permission-vocabulary.generated`.

## Relationships
No graph neighbors are listed. The file refers to these paths and packages:
- The `@vue/tsconfig` package, whose DOM config it extends.
- Generated output under `contracts/`, which it includes and aliases.
- The `tests/` and `src/modules/*/tests/` code, which it excludes. Per the file's comments, `support/e2e` needs Cypress' ambient types and `support/unit` needs Vitest's, so each has its own project.

## Notes
- The `@api*` aliases exist so module stores can import the generated client without relative paths at varying folder depths. Per the file's comment, moving the generated output then means changing one alias entry.
- `composite` is on together with `noEmit`. The incremental build info is written to the `tsBuildInfoFile` path above.
- The file contains `//` comments, so it relies on JSONC parsing, which TypeScript supports.
