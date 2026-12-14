---
source: tsconfig.vitest.json
source_sha256: 1b561b12706785b0c730b175338f568b9b52c98f592ac2cd65a3e321cbec255d
context_sha256: fd1aa056537913e4cb0e66a3b6ff52aac1624118048ab054f51f5986c88a91d7
generated_at: 2026-12-14T09:32:57.675776+00:00
model: claude-code:claude-sonnet-5-5
---

# tsconfig.vitest.json

## Purpose
TypeScript project config used to type-check the Vitest unit tests and their support code. It extends the app config and widens `include` to cover the test, generated-contract, and script files that specs import, while swapping in test-appropriate ambient types.

## Key elements
- `extends: ./tsconfig.app.json`: inherits the app project's base settings.
- `include`: covers these paths.
  - Generated contracts: `contracts/rest.generated/**/*`. Two other generated contract files are also listed by path (an AsyncAPI file and a permission-vocabulary file).
  - App source: `src/**/*` and `src/**/*.vue`.
  - Unit tests: `tests/unit/**/*.ts` and `.tsx`.
  - Module-local tests: `src/modules/*/tests/**/*.ts`.
  - Shared test code: `tests/support/**/*`, `tests/cross-cutting/**/*.ts`, `tests/lighthouse/**/*.ts`.
  - Scripts: `scripts/**/*.ts`.
- `exclude`: `tests/support/e2e/**` and `src/modules/*/tests/e2e/**`. These are the Cypress specs and support files.
- `compilerOptions.composite: true` with `tsBuildInfoFile` at `./node_modules/.tmp/tsconfig.vitest.tsbuildinfo`: makes this a buildable project-reference target.
- `lib: ["ESNext", "DOM"]` and `types: ["vite/client", "node", "jsdom"]`: the ambient environment for Vitest tests running under jsdom.

## Relationships
- `docs/reference/tests.md` is the reference documentation for the test setup that this config type-checks.

## Notes
- The `exclude` entry for `src/modules/*/tests/e2e/**` is load-bearing. `include` claims `src/modules/*/tests/**/*.ts` so co-located unit specs are checked, and co-located e2e specs share that folder. Without the exclude, every `cy.*` call would be a type error in the main type-check.
- The excluded Cypress files are compiled by a separate Cypress tsconfig, because Cypress ambient types are deliberately not loaded here. `types` lists only `vite/client`, `node` and `jsdom`.
- `scripts/**` is primarily owned by the Node tsconfig, which checks `vite.config.ts` and the CLI entry points. It is included here only because a unit spec imports from it. A file imported by a project but not included in it triggers TS6307, not a resolution error.
- The file contains `//` comments, so it is JSONC.
