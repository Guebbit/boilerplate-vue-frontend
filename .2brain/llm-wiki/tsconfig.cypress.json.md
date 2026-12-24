---
source: tsconfig.cypress.json
source_sha256: df71327d7c969e385af6dafa7505830265b26c46d083338f86ab4dd6ee44c1c4
context_sha256: e42ef49de83de9e959fe1aa75e4d6983da681d20c775f3cd083b12eb6e3c1b58
generated_at: 2026-12-24T23:34:41.991685+00:00
model: claude-code:claude-sonnet-5-5
---

# tsconfig.cypress.json

## Purpose
TypeScript project config for the Cypress end-to-end specs, their support code, and the Node-side scripts that `cypress.config.ts` pulls in. It extends `tsconfig.app.json` but swaps in Cypress' ambient types. It is the only project that claims the per-module e2e specs, because the app project excludes `src/modules/*/tests/**`.

## Key elements
- **`extends`**: `./tsconfig.app.json`. It inherits the ESNext + DOM libs and the app's other settings.
- **`include`**: the files this project type-checks:
  - E2E specs and support: `tests/e2e/**`, `tests/support/e2e/**`, `src/modules/*/tests/e2e/**`, `src/modules/*/tests/node/**`.
  - Lighthouse code: `tests/support/lighthouse/**` and `tests/lighthouse/**`.
  - Config and scripts: `cypress.config.ts` and `scripts/**/*.ts`.
  - Shared test helpers: `tests/support/stub.ts`, `problem-stub.ts` and `scenario-description.ts`.
  - Generated contract files under `contracts/rest.generated/`: the error-code list and the Zod response schemas.
  - App files the scripts or support code import: `src/ui/vuetify/theme.ts`, `src/ui/vuetify/breakpoints.ts` and `src/infrastructure/http/contract-mismatch-text.ts`.
- **`exclude`**: empty. It overrides the parent's excludes.
- **`compilerOptions.composite`**: `true`, so the project can take part in project references.
- **`compilerOptions.tsBuildInfoFile`**: `./node_modules/.tmp/tsconfig.cypress.tsbuildinfo`.
- **`compilerOptions.types`**: `["cypress", "node", "jsdom"]`.

## Relationships
- **`cypress.config.ts`**: both a subject and a source of the file's logic.
  - It is listed in `include`.
  - Its `specPattern` is why the per-module e2e specs sit under `src/modules/*/tests/e2e`.
  - Its imports of `scripts/**` are why those scripts are included.
- **`tsconfig.node.json`**: no reference appears in this file. It is a sibling project config in the same set.

## Notes
- The `include` list is built around TS6307. A file that a composite project imports but does not include raises that error, so files imported across projects have to be listed in each project that uses them. This is why `scripts/**`, `theme.ts` and the other app files appear here.
- Adding an import to `cypress.config.ts`, `scripts/**` or the e2e support code can require a matching `include` entry here.
- `tests/support/stub.ts` is described in a comment as the repo's one sanctioned cast seam. A comment says the Vitest project shares it in the same way.
- The `jsdom` types sit alongside the `cypress` and `node` types.
