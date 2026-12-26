---
source: tsconfig.node.json
source_sha256: 2ac109c20d4572ebaf26c42a2492bb0678d9efe4c2adb87f1b6ab8aca523460d
context_sha256: 88d5ab6fd69e2476c8516afd57238ce5134609ef74d3befc5f2df4c9eb74126b
generated_at: 2026-12-25T00:04:10.476743+00:00
model: claude-code:claude-sonnet-5-5
---

# tsconfig.node.json

## Purpose
TypeScript project config for Node-executed code in the repo: build/test tool configs, scripts, and Node-side test support (Cypress tasks, Lighthouse, etc.). It is kept separate from the browser app config so these files get Node types and settings. It is type-check only and emits nothing.

## Key elements
- `extends`: the `@tsconfig/node26` package's base `tsconfig.json` (an npm dependency, not a file in this repo).
- `include`: an explicit allowlist of Node-side files:
  - Tool configs: `vite.config.*`, `vitest.config.*`, `orval.config.*`, `knip.config.*`, `cypress.config.*`.
  - `scripts/**/*.ts`.
  - Shared UI and infrastructure modules used from Node: `src/ui/vuetify/theme.ts`, `src/ui/vuetify/breakpoints.ts`, `src/infrastructure/http/contract-mismatch-text.ts`.
  - E2E task helpers under `tests/support/e2e/`: `layout-task.ts`, `visual-task.ts`, `a11y-task.ts`, `touch-task.ts`, `spec-report.ts`, `admin-api-task.ts`.
  - Lighthouse and unit-test support: `tests/support/lighthouse/**`, `tests/lighthouse/**`, `tests/support/scenario-description.ts`, `tests/support/unit/order-seed.ts`.
  - Per-module Node code: `src/modules/*/tests/lighthouse.ts`, `src/modules/*/tests/e2e/tasks.ts`, `src/modules/*/tests/node/**/*.ts`.
- `compilerOptions`:
  - `composite: true` and `noEmit: true`.
  - `tsBuildInfoFile` set to `./node_modules/.tmp/tsconfig.node.tsbuildinfo`.
  - `module: ESNext` with `moduleResolution: Bundler`.
  - `types: ["node"]`, so only Node globals are loaded.

## Relationships
- `vitest.config.ts` and `vitest.config.mutation.ts` match the `vitest.config.*` include pattern, so this config type-checks them.
- `tsconfig.cypress.json` is the neighboring config for Cypress. The Cypress config file and the E2E task helpers listed above are included here because they run in Node, not in the browser.

## Notes
- `include` is an explicit list, not a glob over everything. A new Node-side file must be added here to be type-checked under Node types.
- Because `composite` is on and `noEmit` is also set, the build-info file is the only artifact, and it is written under the `node_modules/.tmp` directory.
