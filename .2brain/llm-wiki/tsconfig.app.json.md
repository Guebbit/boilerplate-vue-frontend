---
source: tsconfig.app.json
generated_at: 2026-12-14T12:48:45.494629+00:00
model: claude-code:claude-sonnet-5-5
---

# tsconfig.app.json

## Purpose
TypeScript project config for the application source and the generated API client. It extends a Vue DOM base config and is used for type-checking only (`noEmit`). Tests are kept out so Cypress and Vitest ambient types don't leak into app code.

## Key elements
- **`extends`**: the `tsconfig.dom.json` base config from the `@vue/tsconfig` package.
- **`include`**: `src/**/*` and `src/**/*.vue`, plus the generated contract files:
  - `contracts/rest.generated/**/*`
  - `contracts/asyncapi.generated.ts`
  - `contracts/permission-vocabulary.generated.ts`
- **`exclude`**: `src/modules/*/tests/**`.
- **Compiler options**:
  - `target` is `ESNext`.
  - `lib` is `ESNext` and `DOM`.
  - `strict`, `composite` and `noEmit` are all on.
  - `tsBuildInfoFile` is `./node_modules/.tmp/tsconfig.app.tsbuildinfo`.
  - `types` is `["vite/client"]`.
- **`paths` aliases**:
  - `@/*` maps to `./src/*`.
  - `@types` maps to `./src/types`.
  - `@api` maps to `contracts/rest.generated/index`.
  - `@api/schemas` maps to the generated Zod schemas.
  - `@api/error-codes`, `@api/routes` and `@api/upload-types` each map to the file of the same name in `contracts/rest.generated/`.
  - `@api/permission-vocabulary` maps to `contracts/permission-vocabulary.generated`.

## Relationships
No graph neighbors are listed. Per the file's own comments, `tests/` has its own separate projects: `support/e2e` for Cypress types and `support/unit` for Vitest types. The `@api*` aliases are used by each module's store.

## Notes
- The `@api*` aliases exist so stores at different folder depths don't need relative paths. They also mean the generated client can be moved by editing a single entry.
- `paths` only affects type resolution here. Runtime and bundler resolution need matching aliases elsewhere. That setup isn't visible in this file.
- `composite` is combined with `noEmit` and a `tsBuildInfoFile` under `node_modules`, so incremental build info is cached outside the source tree.
