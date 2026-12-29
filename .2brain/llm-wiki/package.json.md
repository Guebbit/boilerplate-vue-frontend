---
source: package.json
source_sha256: 6a1482f64f4315bf16dd4d0c3cd8bdfbc70dfada5af66a252e11246fab561850
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-29T05:36:07.419399+00:00
model: claude-code:claude-sonnet-5-5
---

# package.json

## Purpose
npm manifest for `boilerplate-vue-frontend` (v2.0.0, private, ESM, AGPL-3.0-or-later). It defines the project's dependencies and a large set of npm scripts for development, building, linting, contract code generation, auditing, and unit, E2E, visual, Lighthouse and mutation testing.

## Key elements
- **Dev and build scripts**
  - `dev` runs Vite and `preview` runs `vite preview`.
  - `build` runs `type-check-only` (`vue-tsc --build --force`) in parallel with `build-only` (`vite build`) via `run-p`.
  - `build:e2e` builds into `dist-e2e` with the env flags `VITE_VALIDATE_RESPONSES`, `VITE_VALIDATE_REQUESTS`, `VITE_CONTRACT_THROW`, `VITE_I18N_PSEUDO` and `VITE_E2E`.
  - `backend:demo` runs `scripts/demo/run-backend.ts` through `tsx`.
- **Quality gates**
  - `lint` and `lint:fix` run ESLint with `--max-warnings 0` and an 8 GB heap. `lint:fix` also passes `--prune-suppressions`.
  - `prettier:check` and `prettier:fix` run Prettier.
- **Consistency checks**
  - `check:contracts`, `check:pairing`, `check:docs-links`, `check:architecture` (dependency-cruiser on `src`), `check:workflows`, `check:expiry` and `check:unpushed` are each a separate script.
  - `verify:consistency` chains all of them.
- **Code generation**
  - `gen:module-registry`, `gen:api` (Orval, then post-processing scripts writing into `contracts/rest.generated/`), `gen:asyncapi`, `gen:permission-vocabulary` and `gen:shared-rules`.
  - `regenerate` runs all five.
- **Testing**
  - `test:unit` runs Vitest. `test:unit:ci` also writes a JSON report.
  - `test` runs unit tests and then E2E.
  - E2E variants: `test:e2e` (sharded), `:serial`, `:antibot`, `:visual`, `:visual:update`, `:live` and `:dev`. They use Cypress and `scripts/e2e/with-ports.ts` with `start-server-and-test`.
  - Lighthouse: `test:lighthouse`, `:baseline` and `:pull`.
  - Mutation: `test:mutation`, `:diff`, `:check`, `:baseline` and `:pull`.
- **Aggregates**
  - `complete` runs lint, Prettier check, consistency checks, build, docs build and tests.
  - `complete:fix` is the same with the fix variants.
  - `complete:light:fix` runs lint:fix, prettier:fix, consistency checks, type-check and unit tests only.
- **Audits**: `audit:design:*`, `audit:css`, `audit:locale-keys`, `audit:shallow`, `audit:unused` (knip), `audit:duplicates` (jscpd), `audit:test-candidates` and `audit:check-clean`.
- **Docs and containers**
  - `docs:dev`, `docs:build` and `docs:preview` use VitePress.
  - `compose`, `compose:restart` and `compose:rebuild` use `${CONTAINER_ENGINE:-podman} compose`.
- **Lifecycle hooks**: `postinstall` runs `regenerate`. `prepare` runs `husky`.
- **Dependencies** (runtime)
  - Vue 3, Vue Router, Pinia, Vuetify, vue-i18n, TanStack Vue Query, Tailwind CSS 4, Axios and Zod.
  - CASL for abilities, Grafana Faro, zxcvbn-ts, altcha, mermaid, driver.js, lodash-es and lucide icons.
  - The `@guebbit` toolkits.
- **devDependencies** (visible portion)
  - Tooling: Vite plugins, ESLint with many plugins, Vitest, Cypress, Stryker, Orval, AsyncAPI Modelina, dependency-cruiser, knip, jscpd, Lighthouse, MSW, husky, lint-staged and commitlint.
  - The list is cut off in the provided content.

## Relationships
No graph neighbors are listed. The scripts reference these paths by name:
- `scripts/` (contracts, e2e, audit, lighthouse, mutation, ci, pairing, docs, demo and testing)
- `contracts/` (generated output)
- `docs/`
- `src/`
- `tests/e2e/`
- `src/modules/*/tests/e2e/`

## Notes
- `postinstall` regenerates contracts and code on every `npm install`. A failure in any generator will fail installation.
- E2E scripts use `{E2E_APP_PORT}` and `{E2E_BACKEND_PORT}` placeholders, which `scripts/e2e/with-ports.ts` fills in.
- `test:e2e:serial` and `test:e2e:live` read `E2E_SPEC` to select specs. Antibot and visual specs are excluded by default and have their own scripts.
- The visual scripts set dummy `VITE_UMAMI_*` values to keep analytics from reaching a real host.
- Container commands default to Podman unless `CONTAINER_ENGINE` is set.
