---
source: tsconfig.node.json
generated_at: 2026-12-14T12:49:13.923107+00:00
model: claude-code:claude-sonnet-5-5
---

# tsconfig.node.json

## Purpose
TypeScript project configuration for Node-executed code in the repo: tool configs (Vite, Vitest, Orval, Knip, Cypress), scripts, and E2E/Lighthouse support tasks that run under Node rather than in the browser. It extends the shared Node 26 base config from the `@tsconfig/node26` package and is type-check only (`noEmit`).

## Key elements
- **`extends`**: `@tsconfig/node26/tsconfig.json` (from the `@tsconfig/node26` npm package) supplies the base compiler settings.
- **`include`**: an explicit allowlist of Node-side files:
  - Root configs: `vite.config.*`, `vitest.config.*`, `orval.config.*`, `knip.config.*`, `cypress.config.*`.
  - `scripts/**/*.ts`.
  - Shared UI and infrastructure files that config files import: `src/ui/vuetify/theme.ts`, `src/ui/vuetify/breakpoints.ts`, `src/infrastructure/http/contract-mismatch-text.ts`.
  - E2E task helpers in `tests/support/e2e/`: `layout-task.ts`, `visual-task.ts`, `a11y-task.ts`, `touch-task.ts`, `spec-report.ts`, `admin-api-task.ts`.
  - Lighthouse and scenario support: `tests/support/lighthouse/**/*.ts`, `tests/support/scenario-description.ts`, `tests/lighthouse/**/*.ts`.
  - Per-module Node code: `src/modules/*/tests/lighthouse.ts`, `src/modules/*/tests/e2e/tasks.ts`, `src/modules/*/tests/node/**/*.ts`.
- **`compilerOptions`**:
  - `composite: true` and `noEmit: true`.
  - `tsBuildInfoFile` is `./node_modules/.tmp/tsconfig.node.tsbuildinfo`.
  - `module: ESNext` with `moduleResolution: Bundler`.
  - `types: ["node"]`.

## Relationships
- `vitest.config.ts` and `vitest.config.mutation.ts` match the `vitest.config.*` include glob, so this project type-checks them.
- `tsconfig.cypress.json` is a sibling config. The Node-side Cypress files (the `cypress.config.*` glob and the E2E task helpers in `tests/support/e2e/`) are included here rather than in the Cypress project.

## Notes
- `composite: true` requires every file a source file imports to be covered by `include`. That is why individual `src/` and `tests/support/` files are listed. A new file imported by a config or task must be added here.
- `types` is limited to `node`, so browser and Cypress globals are not available in these files.
