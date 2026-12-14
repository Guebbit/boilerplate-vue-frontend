---
source: tsconfig.app.json
generated_at: 2026-12-14T09:32:18.909528+00:00
model: claude-code:claude-sonnet-5-5
---

# tsconfig.app.json

## Purpose
TypeScript project configuration for the application code (the Vue app plus its generated API client). It extends a shared Vue DOM preset and is type-check-only (`noEmit`). Test support code is deliberately left out because Cypress (`support/e2e`) and Vitest (`support/unit`) need their own ambient types and have their own projects.

## Key elements
- **`extends`**: the `tsconfig.dom.json` preset from the `@vue/tsconfig` package provides the base Vue + DOM settings.
- **`include`**: `src/**/*` (including `.vue` files), `contracts/rest.generated/**/*`, `contracts/asyncapi.generated.ts`, and `contracts/permission-vocabulary.generated.ts` (generated files under `contracts/`).
- **`exclude`**: `src/modules/*/tests/**`, which keeps per-module tests out of this project.
- **Compiler options**:
  - `target: ESNext`
  - `lib: ["ESNext", "DOM"]`
  - `strict: true`
  - `composite: true`
  - `noEmit: true`
  - `tsBuildInfoFile` at `./node_modules/.tmp/tsconfig.app.tsbuildinfo`
  - `types: ["vite/client"]`
- **`paths` aliases**:
  - `@/*` maps to `./src/*`.
  - `@types` maps to `./src/types`.
  - `@api` maps to `contracts/rest.generated/index`.
  - `@api/schemas` maps to `schemas.zod`.
  - `@api/error-codes`, `@api/routes` and `@api/upload-types` map to the files of the same name under `contracts/rest.generated/`.
  - `@api/permission-vocabulary` maps to `contracts/permission-vocabulary.generated`.

## Relationships
No graph neighbors. It references the generated files under `contracts/` and the sources under `src/` only through its `include` and `paths` globs. The comments in the file mention separate Cypress and Vitest projects for the test code.

## Notes
- The `@api/*` aliases exist so that module stores, which sit at different folder depths, don't use relative paths. If the generated client moves, only these entries need to change.
- The file contains `//` comments, so it is JSONC, not strict JSON.
- `composite` is combined with `noEmit`. The `.tsbuildinfo` file is written to a temporary directory under `node_modules`.
- `src/**/*.vue` is redundant alongside `src/**/*`, but it is harmless.
