---
source: tsconfig.app.json
source_sha256: 45aba64045f5d882de365b04fa5b0b0846435d60d207d2b414b42aa022f3a3ac
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-29T05:16:00.777654+00:00
model: claude-code:claude-sonnet-5-5
---

# tsconfig.app.json

## Purpose
TypeScript project config for the application code (Vue source plus the generated API client and contracts). It extends the Vue DOM base config and deliberately excludes test support code, which lives in separate projects with their own ambient types (Cypress for e2e, Vitest for unit).

## Key elements
- **`extends`**: `@vue/tsconfig/tsconfig.dom.json`.
- **`include`**: `contracts/rest.generated/**/*`, `contracts/asyncapi.generated.ts`, `contracts/permission-vocabulary.generated.ts`, `src/**/*`, `src/**/*.vue`.
- **`exclude`**: `src/modules/*/tests/**`.
- **Compiler options**:
  - `target` is `ESNext`, and `lib` is `ESNext` plus `DOM`.
  - `strict` is on.
  - `composite` is on and `noEmit` is on. The build info goes to `./node_modules/.tmp/tsconfig.app.tsbuildinfo`.
  - `types` is limited to `vite/client`.
- **`paths` aliases**:
  - `@/*` maps to `./src/*`.
  - `@types` maps to `./src/types`.
  - `@api` maps to `contracts/rest.generated/index`.
  - `@api/schemas`, `@api/error-codes`, `@api/routes`, `@api/route-hints` and `@api/upload-types` map to the matching files in `contracts/rest.generated/`. The schemas file is `schemas.zod`.
  - `@api/permission-vocabulary` maps to `contracts/permission-vocabulary.generated`.

## Relationships
No graph neighbors. The file refers to these paths:
- the generated client and contracts under `contracts/`
- the application sources under `src/`
- the test-support projects (e2e and unit), which it names only as excluded

## Notes
- The `@api*` aliases exist so module stores don't use relative paths at varying folder depths. If the generated client moves, only the alias entries need to change.
- Files under `src/modules/*/tests/**` are excluded here, so they are type-checked by the other projects.
- This file contains `//` comments, so it is parsed as JSONC.
- The `paths` entries here only affect type resolution. The file doesn't show whether the bundler or test runner has matching aliases.
