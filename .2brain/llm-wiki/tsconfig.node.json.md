---
source: tsconfig.node.json
generated_at: 2026-12-19T06:50:22.679458+00:00
model: claude-code:claude-sonnet-5-5
---

# tsconfig.node.json

## Purpose
TypeScript project config for Node-executed code: build and tool configs, scripts, and Node-side test support files. It is kept separate from the browser/app tsconfig so these files are type-checked against Node types and Node-oriented defaults.

## Key elements
- `extends`: `@tsconfig/node26/tsconfig.json` (a shared base config package, not a file in this repository), which supplies the base Node 26 settings.
- `include`: an explicit list of Node-side files:
  - Tool configs: `vite.config.*`, `vitest.config.*`, `orval.config.*`, `knip.config.*`, `cypress.config.*`.
  - `scripts/**/*.ts`.
  - A few shared source files used by those configs: `src/ui/vuetify/theme.ts`, `src/ui/vuetify/breakpoints.ts`, `src/infrastructure/http/contract-mismatch-text.ts`.
  - Cypress task and support files under `tests/support/e2e/`: `layout-task`, `visual-task`, `a11y-task`, `touch-task`, `spec-report` and `admin-api-task`.
  - Other test support: `tests/support/lighthouse/**`, `tests/support/scenario-description.ts`, `tests/support/unit/order-seed.ts`, `tests/lighthouse/**`.
  - Per-module Node code: `src/modules/*/tests/lighthouse.ts`, `src/modules/*/tests/e2e/tasks.ts`, `src/modules/*/tests/node/**/*.ts`.
- `compilerOptions`:
  - `composite: true`, so the project can be used as a TypeScript project reference.
  - `noEmit: true`, so the project is type-check only.
  - `tsBuildInfoFile` is `./node_modules/.tmp/tsconfig.node.tsbuildinfo`.
  - `module: ESNext` and `moduleResolution: Bundler`.
  - `types: ["node"]`, so only Node globals are loaded.

## Relationships
- `vitest.config.ts` and `vitest.config.mutation.ts` both match the `vitest.config.*` include pattern. This config is what type-checks them under Node settings.

## Notes
- The `include` list is explicit and not a broad glob. A new Node-only file, such as a Cypress task or a shared constant used by a config, must be added here to be type-checked.
- Files in `src/` that are shared between app and tooling (theme, breakpoints, contract-mismatch text) are listed here too, so they get checked under Node types as well.
- `types` is limited to `node`, so DOM and test-runner globals are not available in these files unless they are imported.
