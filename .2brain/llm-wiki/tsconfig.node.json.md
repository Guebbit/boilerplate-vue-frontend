---
source: tsconfig.node.json
generated_at: 2026-12-15T05:43:58.167577+00:00
model: claude-code:claude-sonnet-5-5
---

# tsconfig.node.json

## Purpose
TypeScript project configuration for Node-executed code: build and tool configs, scripts, and Node-side test/E2E support files. It keeps these files type-checked under Node settings, separate from browser app code. It is a composite, no-emit config that is used only for type checking.

## Key elements
- `extends`: inherits from the `@tsconfig/node26` package's `tsconfig.json` (an external base config, not a file in this repository).
- `include`: lists the files covered by this project:
  - Tool configs: `vite.config.*`, `vitest.config.*`, `orval.config.*`, `knip.config.*`, `cypress.config.*`.
  - `scripts/**/*.ts`.
  - A few shared `src` files: `src/ui/vuetify/theme.ts`, `src/ui/vuetify/breakpoints.ts`, and `src/infrastructure/http/contract-mismatch-text.ts`.
  - E2E task helpers in `tests/support/e2e/`: `layout-task`, `visual-task`, `a11y-task`, `touch-task`, `spec-report`, and `admin-api-task`.
  - Lighthouse code: `tests/support/lighthouse/**/*.ts`, `tests/lighthouse/**/*.ts`, and `src/modules/*/tests/lighthouse.ts`.
  - `tests/support/scenario-description.ts`.
  - Per-module Node code: `src/modules/*/tests/e2e/tasks.ts` and `src/modules/*/tests/node/**/*.ts`.
- `compilerOptions`:
  - `composite: true` and `noEmit: true`.
  - `tsBuildInfoFile` is `./node_modules/.tmp/tsconfig.node.tsbuildinfo`.
  - `module: ESNext` with `moduleResolution: Bundler`.
  - `types: ["node"]`, so only Node ambient types are loaded.

## Relationships
- `vitest.config.ts` and `vitest.config.mutation.ts` match the `vitest.config.*` include pattern, so they are type-checked under this config.
- `tsconfig.cypress.json` is a sibling config. This file also covers the Cypress config (via the `cypress.config.*` pattern) and the Node-side E2E task files, so `tsconfig.cypress.json` presumably handles the Cypress/browser-side specs. That split is inferred from the include list, not stated in the file.

## Notes
- The include list is explicit and narrow. A new Node-side file outside these patterns, such as a new E2E task helper, must be added here to be type-checked.
- A few UI and infrastructure files from `src` are included because Node configs or tasks import them.
