---
source: tsconfig.node.json
source_sha256: 2ac109c20d4572ebaf26c42a2492bb0678d9efe4c2adb87f1b6ab8aca523460d
context_sha256: 88d5ab6fd69e2476c8516afd57238ce5134609ef74d3befc5f2df4c9eb74126b
generated_at: 2026-12-24T23:34:53.931920+00:00
model: claude-code:claude-sonnet-5-5
---

# tsconfig.node.json

## Purpose
TypeScript project config for Node-executed code: build/tool configs, scripts, and Node-side test support. It is type-check only (`noEmit`) and sits apart from the browser/app tsconfig so these files get Node types and bundler-style module resolution.

## Key elements
- `extends`: the Node 26 base config from the `@tsconfig/node26` package.
- `include`: an explicit allowlist of files, grouped as follows:
  - Tool configs: Vite, Vitest, Orval, Knip and Cypress config files, matched by `<tool>.config.*` globs.
  - `scripts/**/*.ts`.
  - Shared UI and infrastructure files used from Node: `src/ui/vuetify/theme.ts`, `src/ui/vuetify/breakpoints.ts`, `src/infrastructure/http/contract-mismatch-text.ts`.
  - Cypress Node-side task and helper files under `tests/support/e2e/`: `layout-task.ts`, `visual-task.ts`, `a11y-task.ts`, `touch-task.ts`, `spec-report.ts`, `admin-api-task.ts`.
  - Lighthouse files: `tests/support/lighthouse/**`, `tests/lighthouse/**`, `src/modules/*/tests/lighthouse.ts`.
  - Other test support: `tests/support/scenario-description.ts`, `tests/support/unit/order-seed.ts`.
  - Per-module Node tests and tasks: `src/modules/*/tests/e2e/tasks.ts`, `src/modules/*/tests/node/**/*.ts`.
- `compilerOptions`:
  - `composite: true` and `noEmit: true`.
  - `tsBuildInfoFile`: `./node_modules/.tmp/tsconfig.node.tsbuildinfo`.
  - `module: ESNext` and `moduleResolution: Bundler`.
  - `types: ["node"]`.

## Relationships
- `vitest.config.ts` and `vitest.config.mutation.ts` are matched by the Vitest config glob in `include`, so they are type-checked under this config.
- `tsconfig.cypress.json` is a sibling config. The Cypress Node-side files (the Cypress config and the `tests/support/e2e` task files) are included here, which suggests the Cypress config handles the browser-side specs. The file content doesn't show how the two are linked.

## Notes
- `include` is a hand-maintained allowlist. A new Node-side file needs an entry here, or it isn't covered by this project.
- `composite: true` combined with `noEmit: true` lets the config be used as a project reference while writing only the build-info file, which goes under the `node_modules` temp directory.
