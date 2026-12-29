---
source: tsconfig.app.json
source_sha256: 45aba64045f5d882de365b04fa5b0b0846435d60d207d2b414b42aa022f3a3ac
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-29T06:20:32.364288+00:00
model: claude-code:claude-sonnet-5-5
---

# tsconfig.app.json

## Purpose
TypeScript project configuration for the application code and its generated API client. It extends the Vue DOM base config and is a composite, type-check-only project (`noEmit`). Tests are deliberately kept out because Cypress (e2e) and Vitest (unit) each need their own ambient types and belong to separate projects.

## Key elements
- **`extends`**: `@vue/tsconfig/tsconfig.dom.json`.
- **`include`**: `src/**/*` (including `.vue` files), `contracts/rest.generated/**/*`, `contracts/asyncapi.generated.ts` and `contracts/permission-vocabulary.generated.ts`.
- **`exclude`**: `src/modules/*/tests/**`.
- **Compiler options**:
  - `target` is `ESNext`.
  - `lib` is `ESNext` and `DOM`.
  - `strict`, `composite` and `noEmit` are all on.
  - `tsBuildInfoFile` is `./node_modules/.tmp/tsconfig.app.tsbuildinfo`.
  - `types` is limited to `vite/client`.
- **`paths` aliases**:
  - `@/*` maps to `./src/*`, and `@types` maps to `./src/types`.
  - `@api` maps to `contracts/rest.generated/index`.
  - These `@api/*` aliases map into `contracts/rest.generated/`: `schemas` (to `schemas.zod`), `error-codes`, `routes`, `route-hints` and `upload-types`.
  - `@api/permission-vocabulary` maps to `contracts/permission-vocabulary.generated`.

## Relationships
No graph neighbors are listed. The config points at the generated `contracts/` outputs and at `src/`. Its comments say module stores import the generated client through the `@api` aliases from varying folder depths. A separate test-oriented project config is implied for the excluded `tests/` code, but none is named in this file.

## Notes
- The `@api*` aliases exist so that moving the generated client's location only requires editing this file, in the `paths` entries.
- `types: ["vite/client"]` means no other `@types/*` packages are auto-included in this project, so Cypress and Vitest globals are unavailable here.
- `src/modules/*/tests/**` is excluded even though it sits under `src/**/*`.
- The file contains `//` comments, so it is JSONC.
