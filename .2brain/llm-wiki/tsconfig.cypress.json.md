---
source: tsconfig.cypress.json
generated_at: 2026-12-14T09:32:30.870008+00:00
model: claude-code:claude-sonnet-5-5
---

# tsconfig.cypress.json

## Purpose
TypeScript project config for the Cypress end-to-end tests and the Node-side tooling that supports them. It extends `tsconfig.app.json` but claims the e2e specs (including per-module ones under `src/modules/*/tests/e2e`) that the app config excludes, and gives them Cypress' ambient types instead of the app's.

## Key elements
- `extends: ./tsconfig.app.json`: inherits ESNext + DOM libs and the app's modern built-ins (`replaceAll`, `Array.at`/`toSorted`).
- `include`: explicit list covering:
  - e2e specs and support: `tests/e2e/**`, `tests/support/e2e/**`, `src/modules/*/tests/e2e/**`, `src/modules/*/tests/node/**`
  - Lighthouse code: `tests/support/lighthouse/**`, `tests/lighthouse/**`
  - shared support files: `tests/support/stub.ts`, `problem-stub.ts`, `scenario-description.ts`
  - `cypress.config.ts` and `scripts/**/*.ts`
  - generated contract files under `contracts/rest.generated/` (the error-code list and the generated response schemas)
  - app files read by the support code: `src/ui/vuetify/theme.ts`, `src/ui/vuetify/breakpoints.ts`, `src/infrastructure/http/contract-mismatch-text.ts`
- `exclude: []`: clears any inherited excludes.
- `compilerOptions.composite: true` with `tsBuildInfoFile` at `./node_modules/.tmp/tsconfig.cypress.tsbuildinfo`.
- `compilerOptions.types: ["cypress", "node", "jsdom"]`.

## Relationships
- `cypress.config.ts` is itself included in this project. Its `specPattern` is what places domain e2e specs inside modules, and it imports files under `scripts/**`, which is why those are included too.
- `tsconfig.node.json` is a graph neighbor, but this file doesn't reference it. The only base it names is `tsconfig.app.json`.

## Notes
- Many `include` entries exist only to avoid TS6307. In a composite project, a file that is imported but not included is an error, so imported files are listed explicitly. This is also why `tests/support/stub.ts` and `scripts/**` are shared with the Vitest project.
- The unit project also checks `tests/support/problem-stub.ts`. The include comment calls `tests/support/stub.ts` the repo's one sanctioned cast seam.
- When a new file is imported by Cypress support code or `cypress.config.ts` from outside these globs, it must be added here.
