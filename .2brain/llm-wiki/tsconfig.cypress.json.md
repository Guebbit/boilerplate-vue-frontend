---
source: tsconfig.cypress.json
generated_at: 2026-12-14T12:48:58.624283+00:00
model: claude-code:claude-sonnet-5-5
---

# tsconfig.cypress.json

## Purpose
TypeScript project config for everything Cypress-related: e2e specs, their support code, Lighthouse helpers, Node-side tests, and `cypress.config.ts` itself. It extends the app config but gives these files Cypress' ambient types instead of the app's. It is a `composite` project, so every file it imports must also be listed in `include`.

## Key elements
- **`extends`**: `./tsconfig.app.json`, which supplies ESNext and DOM libs and the app's compiler settings.
- **`include`**: the files this project owns:
  - `tests/e2e/**`, `tests/support/e2e/**`, `tests/support/lighthouse/**` and `tests/lighthouse/**`.
  - Shared helpers: `tests/support/stub.ts`, `problem-stub.ts` and `scenario-description.ts`.
  - Per-domain specs: `src/modules/*/tests/e2e/**` and `src/modules/*/tests/node/**`.
  - `cypress.config.ts` and `scripts/**/*.ts`.
  - Generated contract files under `contracts/rest.generated/`: `error-codes.ts` and `schemas.zod.ts`.
  - App sources that scripts or support code read: `src/ui/vuetify/theme.ts`, `src/ui/vuetify/breakpoints.ts` and `src/infrastructure/http/contract-mismatch-text.ts`.
- **`exclude`**: set to `[]`, which overrides any inherited exclusions.
- **`compilerOptions.composite`**: `true`.
- **`compilerOptions.tsBuildInfoFile`**: `./node_modules/.tmp/tsconfig.cypress.tsbuildinfo`.
- **`compilerOptions.types`**: `["cypress", "node", "jsdom"]`.

## Relationships
- **`cypress.config.ts`**: it is included in this project. It imports files under `scripts/**`, which is why that glob is included too. Its `specPattern` finds the per-domain specs under `src/modules/*/tests/e2e`.
- **`tsconfig.node.json`**: it is a graph neighbor, but this file does not reference it. Nothing in the file shows a direct link.

## Notes
- The recurring reason for extra `include` entries is TS6307. A file imported by a composite project but not included in it triggers that error. Many entries exist only to satisfy this.
- The file's comments say `tsconfig.app.json` excludes `src/modules/*/tests/**`, so this project is the only one that claims the domain e2e specs. They also say some entries are shared with a Vitest project config (`tsconfig.vitest.json`), which has its own `scripts/**/*.ts` entry.
- Adding an import to Cypress support code or `scripts/**` that reaches a new file outside the current globs will probably require adding that file to `include`.
- The file contains `//` comments, so it relies on JSONC parsing, which `tsc` supports.
