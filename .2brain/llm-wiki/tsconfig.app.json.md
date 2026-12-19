---
source: tsconfig.app.json
generated_at: 2026-12-19T06:49:58.796755+00:00
model: claude-code:claude-sonnet-5-5
---

# tsconfig.app.json

## Purpose
TypeScript project configuration for the application source itself, including the generated API client and contract files. It extends the Vue DOM base config and is type-check only (`noEmit`). Test support code is deliberately kept out, because Cypress (`support/e2e`) and Vitest (`support/unit`) need their own ambient types and have separate projects.

## Key elements
- **`extends`**: `@vue/tsconfig/tsconfig.dom.json`, a base config from the `@vue/tsconfig` package rather than a file in this repository.
- **`include`**:
  - `contracts/rest.generated/**/*`
  - `contracts/asyncapi.generated.ts`
  - `contracts/permission-vocabulary.generated.ts`
  - `src/**/*`
  - `src/**/*.vue`
- **`exclude`**: `src/modules/*/tests/**`.
- **Compiler options**:
  - `target` is `ESNext`.
  - `lib` is `ESNext` and `DOM`.
  - `strict` is on.
  - `composite` is on and `noEmit` is on.
  - `tsBuildInfoFile` is `./node_modules/.tmp/tsconfig.app.tsbuildinfo`.
  - `types` is `["vite/client"]` only.
- **`paths` aliases**:
  - `@/*` maps to `./src/*`.
  - `@types` maps to `./src/types`.
  - `@api` maps to `contracts/rest.generated/index`.
  - `@api/schemas` maps to `contracts/rest.generated/schemas.zod`.
  - `@api/error-codes` maps to `contracts/rest.generated/error-codes`.
  - `@api/routes` maps to `contracts/rest.generated/routes`.
  - `@api/upload-types` maps to `contracts/rest.generated/upload-types`.
  - `@api/permission-vocabulary` maps to `contracts/permission-vocabulary.generated`.

## Relationships
No graph neighbors. The file refers to these things by path or name:
- the `@vue/tsconfig` base config (an external package)
- the `contracts/` generated outputs. The `include` list names `contracts/asyncapi.generated.ts` and `contracts/permission-vocabulary.generated.ts`, which are generated outputs and may not be present in the repository until generated.
- the `src/` tree
- the separate Cypress and Vitest test projects mentioned in its comments

## Notes
- The `@api*` aliases exist so module stores don't need relative paths to the generated client from varying folder depths. If the generated output moves, only these entries need to change.
- The aliases only affect TypeScript resolution here. This file doesn't show whether the bundler or test runner has matching aliases.
- `types` is limited to `vite/client`, so Cypress and Vitest globals are not available in files this project covers.
- `src/modules/*/tests/**` is excluded even though it is under `src/**/*`.
