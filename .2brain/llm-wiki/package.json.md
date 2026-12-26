---
source: package.json
source_sha256: 4077514ac8810b561b4a3c6f2cbea617067bd0982bab314360d5f3fc6777765b
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-24T23:23:58.520733+00:00
model: claude-code:claude-sonnet-5-5
---

# package.json

## Purpose
npm manifest for `boilerplate-vue-frontend` (v3.0.0, private, ESM, AGPL-3.0-or-later). It declares the Vue 3 frontend's runtime and dev dependencies. It also defines the npm scripts for development, building, linting, contract and code generation, auditing, and unit, e2e, Lighthouse and mutation testing.

## Key elements
- **Core dev/build scripts**
  - `dev` and `preview` run Vite.
  - `build` runs `type-check-only` (`vue-tsc --build --force`) in parallel with `build-only` (`vite build`) via `run-p`.
  - `build:e2e` builds into `dist-e2e` with `VITE_VALIDATE_RESPONSES`, `VITE_VALIDATE_REQUESTS`, `VITE_CONTRACT_THROW` and `VITE_I18N_PSEUDO` set.
  - `backend:demo` starts a demo backend through `scripts/demo/run-backend.ts`.
- **Quality scripts**
  - `lint` and `lint:fix` run ESLint with `--max-warnings 0` and an 8 GB heap. `lint:fix` also passes `--prune-suppressions`.
  - `prettier:check` and `prettier:fix` run Prettier.
- **Consistency checks**
  - `check:contracts`, `check:pairing`, `check:docs-links`, `check:architecture` (dependency-cruiser on `src`), `check:workflows`, `check:expiry` and `check:unpushed` are the individual checks.
  - `verify:consistency` chains all of them.
- **Audit scripts** (`audit:*`)
  - These cover design capture, plan and check, CSS, unused locale keys, shallow-code candidates, unused code (knip), duplicates (jscpd), test-honesty candidates, and `audit:check-clean`.
- **Testing scripts**
  - `test:unit` runs Vitest. `test:unit:ci` adds a JSON report.
  - `test:e2e` and its variants (`serial`, `antibot`, `visual`, `visual:update`, `live`, `dev`) use Cypress. Most are wrapped in `scripts/e2e/with-ports.ts` and `start-server-and-test`, with `{E2E_APP_PORT}` and `{E2E_BACKEND_PORT}` placeholders.
  - `test:lighthouse*` handles the build, baseline update and baseline pull.
  - `test:mutation*` covers run, diff, baseline check, baseline update and report pull.
  - `test` runs unit and then e2e.
- **Code generation**
  - `gen:module-registry`, `gen:api` (orval, then post-processing scripts that write into `contracts/rest.generated/`), `gen:asyncapi`, `gen:permission-vocabulary` and `gen:shared-rules`.
  - `regenerate` runs all of them.
- **Docs and containers**
  - `docs:dev`, `docs:build` and `docs:preview` use VitePress on `docs`.
  - `compose*` wraps `${CONTAINER_ENGINE:-podman} compose`, with restart and rebuild helpers.
- **Aggregates**
  - `complete` runs lint, Prettier check, consistency, build, docs build and tests.
  - `complete:fix` is the same with auto-fixes.
  - `complete:light:fix` is a lighter variant that runs a type check and unit tests only.
- **Lifecycle hooks**
  - `postinstall` runs `regenerate`.
  - `prepare` runs `husky`.
- **Dependencies**
  - Vue 3, vue-router, pinia, vue-i18n, Vuetify, Tailwind 4, TanStack Vue Query, zod, axios, CASL (`@casl/ability`), Grafana Faro, mermaid, altcha, zxcvbn-ts, driver.js, `@guebbit/js-toolkit` and `@guebbit/vue-toolkit`.
- **Dev dependencies** (visible portion)
  - Tooling: Vite plugins, ESLint with many plugins, Prettier, commitlint, husky, lint-staged, dependency-cruiser, knip and jscpd.
  - Testing: Cypress with axe and real-events, Vitest tooling, Stryker, msw, fast-check and Lighthouse.
  - Generators: orval and `@asyncapi/modelina`.

## Relationships
No graph neighbors are listed. The scripts reference files under `scripts/`, `contracts/`, `docs/` and `tests/e2e/`, and `src/modules/*/tests/e2e/`. These are tooling entry points, not dependency-graph edges.

## Notes
- `npm install` triggers `postinstall`, which runs the whole `regenerate` chain. Generated contract files are therefore refreshed on install.
- `build` type-checks and bundles in parallel. Extra CLI args are forwarded to `build-only` through `{@}`.
- The e2e scripts use `E2E_APP_PORT` and `E2E_BACKEND_PORT` placeholders. `E2E_SPEC` can narrow the Cypress spec glob in `test:e2e:serial` and `test:e2e:live`.
- The `*.antibot.cy.ts` and `*.visual.cy.ts` specs are excluded from the standard e2e runs and have their own scripts.
- The container engine defaults to podman. Set `CONTAINER_ENGINE` to change it.
