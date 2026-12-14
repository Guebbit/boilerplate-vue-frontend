---
source: package.json
source_sha256: caac0e118e935990c3baab5a7027cf3ea8f52675930e868c6df7da93a003870d
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-14T07:37:07.090912+00:00
model: claude-code:claude-sonnet-5-5
---

# package.json

## Purpose
Manifest for `boilerplate-vue-frontend` (v3.0.0, private, ESM, AGPL-3.0-or-later). It declares the Vue 3 frontend's dependencies, Node/npm engine requirements, and a large set of npm scripts for development, building, code generation, linting, testing, auditing and docs.

## Key elements
- **Runtime stack** (`dependencies`): Vue 3, Vue Router, Pinia, Vuetify, Tailwind CSS 4, vue-i18n, TanStack Vue Query, Axios, Zod, CASL (`@casl/ability`), Grafana Faro (observability), altcha, mermaid, driver.js, zxcvbn-ts, and the in-house `@guebbit/js-toolkit` and `@guebbit/vue-toolkit`.
- **Tooling** (`devDependencies`): Vite 8, Vitest, Cypress (plus axe, real-events and grep plugins), Stryker mutation testing, Lighthouse, ESLint with many plugins, Prettier, TypeScript 6 and vue-tsc, knip, jscpd, dependency-cruiser, orval and Modelina (contract generation), VitePress, MSW, husky, commitlint and lint-staged.
- **Build and dev scripts**:
  - `dev`, `preview`, `build` (runs `type-check-only` and `build-only` in parallel via `run-p`).
  - `build:e2e` builds into `dist-e2e` with `VITE_VALIDATE_RESPONSES`, `VITE_VALIDATE_REQUESTS`, `VITE_CONTRACT_THROW` and `VITE_I18N_PSEUDO` set.
- **Quality scripts**:
  - `lint` and `lint:fix` run ESLint with `--max-warnings 0`.
  - `prettier:check` and `prettier:fix` run Prettier.
  - `check` runs the module-registry and shared-rules generators in `--check` mode, then spec-identity, doc-reference and dependency-cruiser checks.
- **Test scripts**:
  - Unit: `test:unit`, `test:unit:ci`, `test:order-random` (all Vitest).
  - E2E (Cypress, run against a `vite preview` build with `start-server-and-test` and `scripts/e2e/with-ports.ts`): `test:e2e` (sharded), `test:e2e:serial`, `test:e2e:antibot`, `test:e2e:visual`, `test:e2e:visual:update`, `test:e2e:live`, `test:e2e:dev`.
  - Other: `test:lighthouse*` and `test:mutation*` (run, check, baseline and pull variants).
  - `test` runs `test:unit` then `test:e2e`.
- **Code generation**:
  - `gen:module-registry`, `gen:api` (orval, then post-processing scripts that write into `contracts/rest.generated/`), `gen:asyncapi`, `gen:permission-vocabulary`, `gen:shared-rules`.
  - `regenerate` runs all of them.
- **Audit scripts**: `audit:*` cover design manual, CSS, unused locale keys, shallow-code candidates, unused code (knip), duplicates (jscpd), test-honesty ESLint candidates, check-clean and tier-parity.
- **Docs and containers**: `docs:dev`, `docs:build`, `docs:preview` (VitePress). `compose*` wraps `${CONTAINER_ENGINE:-podman} compose`.
- **Aggregates**: `complete`, `complete:fix` and `complete:light:fix` chain lint, prettier, check, build, docs and tests.
- **Hooks**: `postinstall` runs `regenerate`, `prepare` runs `husky`.
- **Other fields**: `overrides` pins `jsonpath-plus` to `^10.4.0`. `engines` requires Node `>=24.15` and npm `>=11.16.0`.

## Relationships
No graph neighbors. The scripts reference files outside this manifest: `scripts/**` (tsx helpers), `contracts/**` (generated outputs), `src/modules/*/tests/e2e`, `tests/e2e/specs`, and the `docs` folder. Their contents are not visible here.

## Notes
- `npm install` triggers `postinstall`, which runs the full `regenerate` chain, so generators must work on a fresh install.
- E2E scripts use `{E2E_APP_PORT}` and `{E2E_BACKEND_PORT}` placeholders, which `scripts/e2e/with-ports.ts` fills in. `E2E_SPEC` overrides the spec glob in `test:e2e:serial` and `test:e2e:live`.
- Antibot and visual specs are excluded from the default E2E globs and have dedicated scripts. Visual scripts set dummy Umami env vars.
- `backend:demo` starts a demo backend for E2E and Lighthouse runs.
- ESLint runs with an 8 GB heap (`--max-old-space-size=8192`).
- The manifest has more fields after `engines` (an `allowScripts` entry begins there) that are not covered here.
