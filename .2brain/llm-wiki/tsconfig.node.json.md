---
source: tsconfig.node.json
generated_at: 2026-12-19T04:50:37.751419+00:00
model: claude-code:claude-sonnet-5-5
---

# tsconfig.node.json

## Purpose
TypeScript project config for Node-executed code: build and tooling configs, scripts, and Node-side test support. It is kept separate from the browser/app config. It extends the shared Node 26 base config and type-checks only, with no emitted output.

## Key elements
- **`extends`**: the `@tsconfig/node26` package's `tsconfig.json` supplies the base Node 26 settings.
- **`include`**: the Node-side files this project covers:
  - Tool configs: `vite.config.*`, `vitest.config.*`, `orval.config.*`, `knip.config.*`, `cypress.config.*`.
  - `scripts/**/*.ts`.
  - Shared UI and HTTP helpers that Node code imports: `src/ui/vuetify/theme.ts`, `src/ui/vuetify/breakpoints.ts`, `src/infrastructure/http/contract-mismatch-text.ts`.
  - Cypress task and support files under `tests/support/e2e/`: `layout-task`, `visual-task`, `a11y-task`, `touch-task`, `spec-report`, `admin-api-task`.
  - Other test support: `tests/support/lighthouse/**`, `tests/support/scenario-description.ts`, `tests/support/unit/order-seed.ts`, `tests/lighthouse/**`.
  - Per-module Node-side tests: `src/modules/*/tests/lighthouse.ts`, `src/modules/*/tests/e2e/tasks.ts`, `src/modules/*/tests/node/**/*.ts`.
- **`compilerOptions`**:
  - `composite: true` and `noEmit: true`.
  - `tsBuildInfoFile` is `./node_modules/.tmp/tsconfig.node.tsbuildinfo`.
  - `module: ESNext`.
  - `moduleResolution: Bundler`.
  - `types: ["node"]`, so only Node globals are loaded.

## Relationships
- `vitest.config.ts` and `vitest.config.mutation.ts` both match the `vitest.config.*` include pattern, so this project type-checks them.

## Notes
- `include` is an explicit allowlist. A new Node-side file outside these patterns isn't covered, so add it to the list.
- Only `node` types are loaded. The listed `src/` files are checked under Node typing, not DOM typing.
- `composite` together with `noEmit` is intended for project-reference setups. The build info is written to a temporary location inside the dependencies folder.
