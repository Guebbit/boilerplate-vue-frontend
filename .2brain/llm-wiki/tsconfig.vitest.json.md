---
source: tsconfig.vitest.json
source_sha256: 1b561b12706785b0c730b175338f568b9b52c98f592ac2cd65a3e321cbec255d
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-14T12:49:24.989297+00:00
model: claude-code:claude-sonnet-5-5
---

# tsconfig.vitest.json

## Purpose
TypeScript project config used to type-check the Vitest unit tests and their supporting code. It extends the app config, adds test, support and generated-contract files, and swaps in Node/jsdom types.

## Key elements
- **`extends`**: inherits from `./tsconfig.app.json`.
- **`include`**:
  - Generated contracts: `contracts/rest.generated/**/*`, plus two generated files under `contracts/` (an AsyncAPI file and a permission-vocabulary file).
  - App source: `src/**/*` and `src/**/*.vue`.
  - Tests: `tests/unit/**/*.ts` and `.tsx`, `src/modules/*/tests/**/*.ts`, `tests/support/**/*`, `tests/cross-cutting/**/*.ts` and `tests/lighthouse/**/*.ts`.
  - Scripts: `scripts/**/*.ts`.
- **`exclude`**: `tests/support/e2e/**` and `src/modules/*/tests/e2e/**` (the Cypress specs).
- **`compilerOptions`**:
  - `composite: true`, with `tsBuildInfoFile` at `./node_modules/.tmp/tsconfig.vitest.tsbuildinfo`.
  - `lib`: `ESNext` and `DOM`.
  - `types`: `vite/client`, `node` and `jsdom`.

## Relationships
- No graph neighbors. The file only references other config and source files by path or in comments, and none of them are tracked as dependency-graph edges.

## Notes
- The `exclude` is load-bearing. `include` claims `src/modules/*/tests/**/*.ts`, and a module's co-located e2e specs live in the same folder. Without the exclude, every `cy.*` call would be a type error in the main type-check, because this project doesn't load the Cypress ambient types. The Cypress specs are compiled by a separate Cypress tsconfig.
- `scripts/**/*.ts` is primarily owned by a separate Node tsconfig, which also checks `vite.config.ts` and the CLI entry points. It is listed here as well because a unit spec imports from `scripts/`. A file imported by a project but not included in it gives TS6307, not a resolution error.
- The file contains `//` comments, so it's JSONC.
