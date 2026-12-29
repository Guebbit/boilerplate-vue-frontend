---
source: tsconfig.vitest.json
source_sha256: 1b561b12706785b0c730b175338f568b9b52c98f592ac2cd65a3e321cbec255d
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-29T06:20:39.289340+00:00
model: claude-code:claude-sonnet-5-5
---

# tsconfig.vitest.json

## Purpose
TypeScript project config used to type-check the unit-test side of the codebase (Vitest specs, test support code, generated contracts and the app source). It extends `tsconfig.app.json` and adds the test files and test-only ambient types, so tests are checked with the same settings as the app.

## Key elements
- `extends: ./tsconfig.app.json`: inherits the app's compiler options.
- `include`:
  - Generated contracts: `contracts/rest.generated/**/*`, `contracts/asyncapi.generated.ts`, `contracts/permission-vocabulary.generated.ts`.
  - App source: `src/**/*` and `src/**/*.vue`.
  - Test code: `tests/unit/**/*.ts` and `.tsx`, `src/modules/*/tests/**/*.ts` (co-located module specs), `tests/support/**/*`, `tests/cross-cutting/**/*.ts`, `tests/lighthouse/**/*.ts`.
  - `scripts/**/*.ts`: included because `tests/unit/scripts/pairing/spec-identity.spec.ts` imports from it.
- `exclude`: `tests/support/e2e/**` and `src/modules/*/tests/e2e/**` (Cypress code).
- `compilerOptions`:
  - `composite: true`, so the project can be referenced and built incrementally.
  - `tsBuildInfoFile`: `./node_modules/.tmp/tsconfig.vitest.tsbuildinfo`.
  - `lib`: `ESNext`, `DOM`.
  - `types`: `vite/client`, `node`, `jsdom`.

## Relationships
- Extends `tsconfig.app.json`.
- Comments in the file refer to `tsconfig.node.json`, which owns `scripts/**` and is the project for `vite.config.ts` and the CLI entry points. They also refer to `tsconfig.cypress.json`, which compiles the excluded e2e files.
- No dependency-graph neighbors were identified.

## Notes
- The `src/modules/*/tests/e2e/**` exclude is load-bearing. `include` claims `src/modules/*/tests/**/*.ts`, and without the exclude the co-located Cypress specs would be pulled in. Every `cy.*` call in them would then be an error, because this project doesn't load the Cypress ambient types.
- `scripts/**/*.ts` is listed here as well as in `tsconfig.node.json`. A file that a composite project imports but doesn't include fails with TS6307, not a resolution error.
- The file contains comments, so it relies on JSONC-tolerant parsing, which TypeScript supports.
