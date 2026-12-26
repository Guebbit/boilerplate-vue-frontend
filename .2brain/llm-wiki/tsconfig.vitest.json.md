---
source: tsconfig.vitest.json
source_sha256: 1b561b12706785b0c730b175338f568b9b52c98f592ac2cd65a3e321cbec255d
context_sha256: fd1aa056537913e4cb0e66a3b6ff52aac1624118048ab054f51f5986c88a91d7
generated_at: 2026-12-25T00:04:22.106974+00:00
model: claude-code:claude-sonnet-5-5
---

# tsconfig.vitest.json

## Purpose
TypeScript project config used to type-check the Vitest unit-test side of the codebase, along with the app sources and generated contracts those tests import. It extends `tsconfig.app.json` and adds the test and support files, a test-appropriate set of ambient types, and its own build-info file.

## Key elements
- `extends`: `./tsconfig.app.json`, so it inherits the app project's settings.
- `include`:
  - Generated contracts: `contracts/rest.generated/**/*`, `contracts/asyncapi.generated.ts` and `contracts/permission-vocabulary.generated.ts` (generated files, matched by path).
  - App source: `src/**/*` and `src/**/*.vue`.
  - Tests: `tests/unit/**/*.ts`, `tests/unit/**/*.tsx`, `src/modules/*/tests/**/*.ts`, `tests/support/**/*`, `tests/cross-cutting/**/*.ts` and `tests/lighthouse/**/*.ts`.
  - `scripts/**/*.ts`.
- `exclude`: `tests/support/e2e/**` and `src/modules/*/tests/e2e/**`, which are the Cypress files.
- `compilerOptions`:
  - `composite: true`, so it can be used as a project reference.
  - `tsBuildInfoFile` is `./node_modules/.tmp/tsconfig.vitest.tsbuildinfo`.
  - `lib` is `ESNext` and `DOM`.
  - `types` is `vite/client`, `node` and `jsdom`.

## Relationships
- `docs/reference/tests.md` is the related test documentation. The config covers the unit, cross-cutting, lighthouse and support test locations that page describes.

## Notes
- The e2e exclusions are load-bearing. `include` claims `src/modules/*/tests/**/*.ts` for co-located unit specs, and a module's co-located e2e specs sit in the same folder. Without `src/modules/*/tests/e2e/**` in `exclude`, every `cy.*` call would be an error in the main type-check. Cypress uses its own ambient types, which this project doesn't load, and those files are compiled by a separate Cypress tsconfig.
- `scripts/**/*.ts` is included only because `tests/unit/scripts/pairing/spec-identity.spec.ts` imports from it. A file that a project imports but doesn't include fails with TS6307 rather than a resolution error. The directory is primarily owned by the Node tsconfig, which is the project the Vite config and CLI entry points are checked under.
- The file contains `//` comments, so it is JSONC.
