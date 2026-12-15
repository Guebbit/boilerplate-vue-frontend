---
source: tsconfig.cypress.json
source_sha256: df71327d7c969e385af6dafa7505830265b26c46d083338f86ab4dd6ee44c1c4
context_sha256: e42ef49de83de9e959fe1aa75e4d6983da681d20c775f3cd083b12eb6e3c1b58
generated_at: 2026-12-15T05:43:46.946073+00:00
model: claude-code:claude-sonnet-5-5
---

# tsconfig.cypress.json

## Purpose
TypeScript project config for the Cypress end-to-end suite, its support code, and the Node-side scripts that `cypress.config.ts` pulls in. It extends `tsconfig.app.json` but swaps in Cypress' ambient types, so e2e code is type-checked separately from the app.

## Key elements
- `extends: ./tsconfig.app.json`: inherits the app's compiler options (ESNext + DOM libs).
- `include`: the files this project claims:
  - E2E specs and support: `tests/e2e/**`, `tests/support/e2e/**`, and `src/modules/*/tests/e2e/**` and `src/modules/*/tests/node/**`.
  - Lighthouse code: `tests/support/lighthouse/**` and `tests/lighthouse/**`.
  - Shared helpers: `tests/support/stub.ts`, `problem-stub.ts` and `scenario-description.ts` (under `tests/support/`).
  - Config and scripts: `cypress.config.ts` and `scripts/**/*.ts`.
  - Generated contract files: the error-code list and the zod response schemas under `contracts/rest.generated/`.
  - App files the tests read: `src/ui/vuetify/theme.ts`, `src/ui/vuetify/breakpoints.ts` and `src/infrastructure/http/contract-mismatch-text.ts`.
- `exclude: []`: clears any inherited exclusions.
- `compilerOptions.composite: true` with `tsBuildInfoFile` set to `./node_modules/.tmp/tsconfig.cypress.tsbuildinfo`.
- `compilerOptions.types: ["cypress", "node", "jsdom"]`: the ambient types for this project.

## Relationships
- `cypress.config.ts`: is itself included in this project. Its `specPattern` finds the per-module e2e specs, and the imports it makes from `scripts/**` are why those scripts are included.
- `tsconfig.node.json`: a graph neighbour. The file content shows no direct reference to it.

## Notes
- This is a `composite` project. A file that a composite project imports but does not include fails with TS6307, which is why several shared files are listed explicitly (`stub.ts`, `scripts/**`, the theme and breakpoints files, and the generated contract files).
- The base `tsconfig.app.json` excludes `src/modules/*/tests/**`, so this project is the only one that type-checks the module-level e2e specs.
- The comments say `stub.ts` is shared with the Vitest project, as is `scripts/**` (like `tsconfig.vitest.json`'s own `scripts/**/*.ts` entry), and that the unit project also checks `problem-stub.ts`.
- `stub.ts` is described as the repo's one sanctioned cast seam.
- The comments say `tests/support/e2e/envelope.ts` re-exports `problem-stub.ts` and builds stubbed failures from the contract's code list. They also say `scripts/design-policy.ts` reads the theme's colour maps and `scripts/e2e/contract-mismatch.ts` matches the app's diagnostic text.
- `types` includes `jsdom` alongside `cypress` and `node`.
