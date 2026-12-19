---
source: tsconfig.cypress.json
generated_at: 2026-12-19T06:50:11.309755+00:00
model: claude-code:claude-sonnet-5-5
---

# tsconfig.cypress.json

## Purpose
TypeScript project config for the Cypress end-to-end tests and the Node-side tooling they rely on. It extends `tsconfig.app.json` but swaps in Cypress' ambient types. It also claims the e2e spec files that the app project excludes (`src/modules/*/tests/**`).

## Key elements
- `extends: ./tsconfig.app.json`: inherits the app's compiler options, including ESNext and DOM libs. The file notes that the project needs the same modern built-ins as the app, such as `String.replaceAll`, `Array.at` and `toSorted`.
- `include`: the files this project type-checks:
  - E2E specs and support: `tests/e2e/**`, `tests/support/e2e/**`, `src/modules/*/tests/e2e/**`, `src/modules/*/tests/node/**`.
  - Lighthouse code: `tests/support/lighthouse/**`, `tests/lighthouse/**`.
  - Shared support files: `tests/support/stub.ts`, `problem-stub.ts` and `scenario-description.ts`.
  - Config and scripts: `cypress.config.ts` and `scripts/**/*.ts`.
  - Generated contract files under `contracts/rest.generated/`: `error-codes.ts` and `schemas.zod.ts`.
  - App files read by the e2e code: `src/ui/vuetify/theme.ts`, `src/ui/vuetify/breakpoints.ts` and `src/infrastructure/http/contract-mismatch-text.ts`.
- `exclude: []`: clears any inherited exclusions.
- `compilerOptions.composite: true`: makes this a composite project, which is why imported files must also be included.
- `tsBuildInfoFile`: `./node_modules/.tmp/tsconfig.cypress.tsbuildinfo`.
- `types: ["cypress", "node", "jsdom"]`: the ambient types used instead of the app's.

## Relationships
- `cypress.config.ts`: included in this project. It imports two files under `scripts/`, so `scripts/**/*.ts` is included to avoid TS6307. Its `specPattern` finds the per-module e2e specs that this project claims.

## Notes
- Composite projects raise TS6307 when a file is imported but not listed in `include`. Most of the broad or odd-looking include entries exist only to avoid that error.
- Several `src/` and `contracts/` files appear here only because e2e support or scripts import them. Examples are the theme and breakpoints, the contract-mismatch text, and the generated error codes and schemas. If an e2e file or script gains a new import, add that file here.
- `tests/support/stub.ts` is described in the file as the repo's one sanctioned cast seam. It is shared with the Vitest project, and `problem-stub.ts` is also checked by the unit project.
- The parent `tsconfig.app.json` excludes `src/modules/*/tests/**`, so this project is the only one covering those specs.
