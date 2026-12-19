---
source: tsconfig.vitest.json
source_sha256: 1b561b12706785b0c730b175338f568b9b52c98f592ac2cd65a3e321cbec255d
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-19T04:50:48.450748+00:00
model: claude-code:claude-sonnet-5-5
---

# tsconfig.vitest.json

## Purpose
TypeScript project config used to type-check the unit-test side of the codebase (Vitest specs, test support code, and the sources they import). It extends a base app config and adds the test files, DOM/Node/jsdom typings, and incremental-build settings.

## Key elements
- `extends: ./tsconfig.app.json`: inherits the app's base compiler options.
- `include`: covers these paths:
  - generated contracts (`contracts/rest.generated`, plus two generated files under `contracts/`)
  - `src/**/*` and `src/**/*.vue`
  - unit specs (`tests/unit/**/*.ts` and `.tsx`)
  - module-local tests (`src/modules/*/tests/**/*.ts`)
  - `tests/support`, `tests/cross-cutting` and `tests/lighthouse`
  - `scripts/**/*.ts`
- `exclude`: `tests/support/e2e/**` and `src/modules/*/tests/e2e/**` (Cypress code).
- `compilerOptions.composite: true`, with `tsBuildInfoFile` at `./node_modules/.tmp/tsconfig.vitest.tsbuildinfo`.
- `lib`: `ESNext` and `DOM`.
- `types`: `vite/client`, `node` and `jsdom`.

## Relationships
- No dependency-graph neighbors were found.
- Comments in the file mention other TypeScript projects that own the files it excludes or shares: one for `scripts/**`, the Vite config and CLI entry points, and one that compiles the excluded Cypress e2e files.

## Notes
- **The e2e exclude is load-bearing.** `include` claims `src/modules/*/tests/**/*.ts`, and a module's co-located e2e specs sit in that same folder. Without the `src/modules/*/tests/e2e/**` exclude, every `cy.*` call would be an error, because this project doesn't load the Cypress ambient types.
- **`scripts/**/*.ts` is included only because a unit spec imports it.** `tests/unit/scripts/pairing/spec-identity.spec.ts` imports from `scripts`. A file that is imported by a composite project but not included in it causes TS6307, not a resolution error. The primary owner of `scripts` is still a separate Node-side project config.
- The file uses `//` comments, so it is JSONC.
