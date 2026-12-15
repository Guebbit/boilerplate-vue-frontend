---
source: package.json
source_sha256: eae4f33e0eef47002f692f3189f0f48e85d0e02f790c181bd16e2d3e8d1ec565
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-14T09:24:55.336726+00:00
model: claude-code:claude-sonnet-5-5
---

# package.json

## Purpose
npm manifest for `boilerplate-vue-frontend` (v3.0.0, private, ESM, AGPL-3.0-or-later). It declares the dependency set for a Vue 3 / Vuetify / Vite frontend and a large set of npm scripts that drive development, builds, code generation, linting, auditing, testing and docs.

## Key elements
- **Runtime stack (`dependencies`)**: Vue 3, vue-router, Pinia, vue-i18n, Vuetify, Tailwind CSS 4, TanStack Vue Query, axios, zod, CASL (`@casl/ability`), Grafana Faro (observability), altcha, zxcvbn-ts, mermaid, driver.js, and the in-house `@guebbit/js-toolkit` and `@guebbit/vue-toolkit`.
- **Tooling (`devDependencies`)**: Vite, vue-tsc and TypeScript, ESLint with many plugins, Prettier, Vitest, Cypress (plus axe, real-events and grep), Stryker (mutation testing), Lighthouse, MSW, fast-check, orval and Modelina (code generation), dependency-cruiser, knip, jscpd, VitePress, husky, commitlint and lint-staged.
- **Dev/build scripts**:
  - `dev`, `preview` and `build-only` wrap Vite.
  - `build` runs `type-check-only` and `build-only` in parallel via `run-p`.
  - `build:e2e` builds into `dist-e2e` with contract-validation and pseudo-i18n env flags (`VITE_VALIDATE_RESPONSES`, `VITE_VALIDATE_REQUESTS`, `VITE_CONTRACT_THROW`, `VITE_I18N_PSEUDO`).
  - `backend:demo` runs `scripts/demo/run-backend.ts`.
- **Quality scripts**:
  - `lint` and `lint:fix` run ESLint with `--max-warnings 0` and an 8 GB heap.
  - `prettier:check` and `prettier:fix` run Prettier.
  - `check` verifies the generated module registry and shared rules, spec identity and doc references, then runs dependency-cruiser on `src`.
- **Audit scripts (`audit:*`)**: design manual, CSS, unused locale keys, shallow-code candidates, knip, jscpd, test-honesty candidates, check-clean and tier parity.
- **Test scripts**:
  - `test:unit` and `test:order-random` run Vitest.
  - `test:e2e` builds `dist-e2e`, serves it with `vite preview` and runs sharded Cypress via `scripts/e2e/run-shards.ts`.
  - Variants: `test:e2e:serial`, `:antibot`, `:visual`, `:visual:update`, `:live` and `:dev`.
  - `test:lighthouse*` handles Lighthouse runs and baselines.
  - `test:mutation*` handles mutation testing and baselines.
  - `test` runs unit and then e2e.
- **Codegen scripts**:
  - `gen:module-registry`, `gen:api` (orval plus post-processing into `contracts/rest.generated/`), `gen:asyncapi`, `gen:permission-vocabulary` and `gen:shared-rules`.
  - `regenerate` runs all of them in sequence.
- **Docs and containers**: `docs:dev`, `docs:build` and `docs:preview` use VitePress. `compose*` wraps `${CONTAINER_ENGINE:-podman} compose`.
- **Aggregates**: `complete` runs lint, prettier check, check, build, docs build and tests. `complete:fix` is the same with auto-fixes. `complete:light:fix` runs a lighter fix, check, type-check and unit-test pass.
- **Lifecycle hooks**: `postinstall` runs `regenerate`, and `prepare` runs `husky`.
- **`overrides`**: pins `jsonpath-plus` to `^10.4.0`.
- **`engines`**: declares a Node requirement, but the value is cut off in the visible content.

## Relationships
No graph neighbors. The scripts reference paths that live elsewhere in the repo:
- `scripts/` holds the tsx entry points.
- `contracts/` holds the generated outputs.
- `tests/e2e/` and `src/modules/*/tests/e2e/` hold the Cypress specs.
- `docs/` is the VitePress root.
- `src/` is the dependency-cruiser target.

## Notes
- `npm install` triggers `postinstall` → `regenerate`, so the generators in `scripts/contracts/` must work for a successful install.
- E2E scripts use `{E2E_APP_PORT}` and `{E2E_BACKEND_PORT}` placeholders, which `scripts/e2e/with-ports.ts` resolves.
- Spec filename suffixes select the e2e suite. The default suites exclude `*.antibot.cy.ts` and `*.visual.cy.ts`, which have their own scripts.
- Visual runs set `VITE_UMAMI_*` env vars to a dummy local endpoint (`127.0.0.1:1`) and pass `--hide-scrollbars` to Electron.
- Default container engine is Podman unless `CONTAINER_ENGINE` is set.
