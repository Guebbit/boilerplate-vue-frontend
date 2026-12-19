---
source: tsconfig.cypress.json
source_sha256: df71327d7c969e385af6dafa7505830265b26c46d083338f86ab4dd6ee44c1c4
context_sha256: ff97eb664862d730690eb2774b703e9c946adf124791a6739e221bace29a349d
generated_at: 2026-12-19T04:50:27.049259+00:00
model: claude-code:claude-sonnet-5-5
---

# tsconfig.cypress.json

## Purpose
TypeScript project config for the Cypress end-to-end layer: specs, their support code, the Lighthouse helpers, and `cypress.config.ts`. It extends `tsconfig.app.json` but claims the e2e files that the app project excludes, so they are type-checked with Cypress' ambient types instead of the app's.

## Key elements
- `extends: ./tsconfig.app.json`: inherits the app's ESNext + DOM libs, so modern built-ins (`String.replaceAll`, `Array.at`/`toSorted`) are available.
- `include`: the files this project owns:
  - `tests/e2e/**`, `tests/support/e2e/**`, `tests/lighthouse/**` and `tests/support/lighthouse/**`.
  - Per-domain specs and node tests in `src/modules/*/tests/e2e/**` and `src/modules/*/tests/node/**`.
  - `cypress.config.ts` and `scripts/**/*.ts`.
  - Shared support: `tests/support/stub.ts`, `problem-stub.ts` and `scenario-description.ts`.
  - Generated contract files under `contracts/rest.generated/` (an error-code list and Zod response schemas).
  - App files the tests read: `src/ui/vuetify/theme.ts`, `src/ui/vuetify/breakpoints.ts` and `src/infrastructure/http/contract-mismatch-text.ts`.
- `exclude: []`: clears any inherited excludes.
- `compilerOptions.composite: true`, with `tsBuildInfoFile` set to `./node_modules/.tmp/tsconfig.cypress.tsbuildinfo`.
- `compilerOptions.types: ["cypress", "node", "jsdom"]`: the ambient types for this project.

## Relationships
- `cypress.config.ts` is included in this project. Its `specPattern` finds the per-domain e2e specs under `src/modules/*/tests/e2e`. It also imports two files under `scripts/`, which is why `scripts/**/*.ts` is included.

## Notes
- Because the project is `composite`, any file it imports must also be in `include`, or TypeScript reports TS6307. Most of the odd-looking entries exist for this reason, such as `scripts/**`, `stub.ts`, the generated contract files and the `src/ui`/`src/infrastructure` files. When a test or script imports a new file, add it here.
- The parent `tsconfig.app.json` excludes `src/modules/*/tests/**`, so this project is the only one that claims those specs.
- `stub.ts` is described in the file as the repo's one sanctioned cast seam. It and `scripts/**` are shared with the Vitest project in the same way.
