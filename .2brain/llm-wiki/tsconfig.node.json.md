---
source: tsconfig.node.json
generated_at: 2026-12-14T09:32:46.009798+00:00
model: claude-code:claude-sonnet-5-5
---

# tsconfig.node.json

## Purpose
TypeScript project config for Node-executed code: build/tooling configs, scripts, and Node-side test support (Cypress tasks, Lighthouse, module-level node tests). It is type-check only (`noEmit`) and keeps this code separate from the browser/app tsconfig.

## Key elements
- `extends`: the `@tsconfig/node26` package's `tsconfig.json`, the Node 26 base preset (an npm dependency, not a file in this repo).
- `include`: an explicit allowlist of files:
  - Tool configs: `vite.config.*`, `vitest.config.*`, `orval.config.*`, `knip.config.*`, `cypress.config.*`.
  - `scripts/**/*.ts`.
  - Shared app files that Node-side configs import: `src/ui/vuetify/theme.ts`, `src/ui/vuetify/breakpoints.ts`, `src/infrastructure/http/contract-mismatch-text.ts`.
  - E2E task helpers in `tests/support/e2e/`: `layout-task`, `visual-task`, `a11y-task`, `touch-task`, `spec-report`, `admin-api-task`.
  - Lighthouse and scenario support: `tests/support/lighthouse/**`, `tests/support/scenario-description.ts`, `tests/lighthouse/**`.
  - Per-module Node code: `src/modules/*/tests/lighthouse.ts`, `src/modules/*/tests/e2e/tasks.ts`, `src/modules/*/tests/node/**/*.ts`.
- `compilerOptions`:
  - `composite: true` and `noEmit: true`, with `tsBuildInfoFile` set to `./node_modules/.tmp/tsconfig.node.tsbuildinfo`.
  - `module: ESNext` and `moduleResolution: Bundler`.
  - `types: ["node"]`, so only Node globals are loaded.

## Relationships
- `vitest.config.ts` and `vitest.config.mutation.ts` match the `vitest.config.*` include pattern, so they are type-checked under this config.
- `tsconfig.cypress.json` is a sibling config. This file also includes Cypress-related Node code (the `cypress.config.*` pattern and the E2E task helpers), which run in Node. The graph shows a relationship, but this file does not reference it directly.

## Notes
- New Node-side files are not picked up automatically. They must match one of the `include` globs, or be added to the list.
- `types: ["node"]` means DOM and test-framework globals are unavailable in the included files.
