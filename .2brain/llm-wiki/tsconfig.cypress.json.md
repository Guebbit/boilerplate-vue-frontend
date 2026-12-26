---
source: tsconfig.cypress.json
source_sha256: df71327d7c969e385af6dafa7505830265b26c46d083338f86ab4dd6ee44c1c4
context_sha256: e42ef49de83de9e959fe1aa75e4d6983da681d20c775f3cd083b12eb6e3c1b58
generated_at: 2026-12-25T00:03:59.046001+00:00
model: claude-code:claude-sonnet-5-5
---

# tsconfig.cypress.json

## Purpose
TypeScript project config for the Cypress end-to-end layer: specs, support code, Lighthouse helpers, per-module e2e/node tests, and `cypress.config.ts`. It extends `tsconfig.app.json` but swaps in Cypress' ambient types. This is needed because the app project excludes `src/modules/*/tests/**`, so this project is the only one that claims those files.

## Key elements
- `extends`: `./tsconfig.app.json`. It inherits the ESNext + DOM libs, which Cypress' TS guide requires and which provide built-ins like `String.replaceAll` and `Array.at`/`toSorted`.
- `include`:
  - Cypress specs and support: `tests/e2e/**`, `tests/support/e2e/**`, `tests/support/lighthouse/**`, `tests/lighthouse/**`.
  - Per-module tests: `src/modules/*/tests/e2e/**` and `src/modules/*/tests/node/**`.
  - The config file itself: `cypress.config.ts`.
  - Shared helpers: `tests/support/stub.ts` (the repo's one sanctioned cast seam), `tests/support/problem-stub.ts`, `tests/support/scenario-description.ts`.
  - Generated contract files under `contracts/rest.generated/` (the error-code list and the generated Zod response schemas), used by the e2e envelope support and the empty-state rows.
  - Imported scripts and app files: `scripts/**/*.ts`, `src/ui/vuetify/theme.ts`, `src/ui/vuetify/breakpoints.ts`, `src/infrastructure/http/contract-mismatch-text.ts`.
- `exclude`: `[]`, which clears whatever the base config excludes.
- `compilerOptions.composite`: `true`, so the project can be referenced.
- `compilerOptions.tsBuildInfoFile`: `./node_modules/.tmp/tsconfig.cypress.tsbuildinfo`.
- `compilerOptions.types`: `["cypress", "node", "jsdom"]`.

## Relationships
- `cypress.config.ts` is both included here and the reason for several entries. Its `specPattern` setup and backend-path setup import `scripts/**`, so those files must be included too.
- `tsconfig.node.json` is a graph neighbor, but this file has no reference to it. This file doesn't mention `tsconfig.node.json`, so any link between them goes through the shared graph (for example, both configs covering config-time or Node-side code).

## Notes
- **TS6307 rule:** a composite project that imports a file it doesn't include fails with TS6307. That is why many helpers and app files, such as `theme.ts`, `breakpoints.ts` and `contract-mismatch-text.ts`, are listed even though they aren't Cypress code. When you add a new import to the e2e support or `scripts/`, add the file here as well.
- **Duplicate coverage:** files shared with the Vitest project, such as the stub builders and `scripts/**/*.ts`, are type-checked by both projects.
- **Config format:** the file uses JSONC comments, which are valid in tsconfig.
