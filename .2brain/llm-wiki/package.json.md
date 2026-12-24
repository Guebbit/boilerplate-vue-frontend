---
source: package.json
source_sha256: f5f857195fcaf89c774f9f5c240ac51a7d113ac138ba82056ea07313f2ba96b9
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-24T23:13:57.686637+00:00
model: claude-code:claude-sonnet-5-5
---

# package.json

## Purpose
npm manifest for `boilerplate-vue-frontend` (v3.0.0, private, ESM, AGPL-3.0-or-later). It declares the Vue 3 + Vuetify frontend's dependencies and a large set of npm scripts covering dev, build, linting, contract code generation, auditing, unit/E2E/mutation/Lighthouse testing, docs, and container tooling.

## Key elements
- **Runtime dependencies**: Vue 3, vue-router, Pinia, vue-i18n, Vuetify, Tailwind CSS 4, TanStack Vue Query, axios, zod, CASL (`@casl/ability`) for permissions, Grafana Faro (observability), mermaid, altcha, zxcvbn-ts, driver.js, lodash-es, and the in-house `@guebbit/js-toolkit` and `@guebbit/vue-toolkit`.
- **Dev dependencies** (visible portion): ESLint 10 with many plugins (boundaries, vue, unicorn, jsdoc, tailwind, a11y), Prettier, commitlint, husky, lint-staged, Cypress (with axe, grep, real-events), Vitest, jsdom, msw, fast-check, Stryker (mutation), Lighthouse, knip, jscpd, dependency-cruiser, orval, `@asyncapi/modelina`, `tsx`-style TypeScript tooling, `@vitejs/plugin-vue`, and `@tailwindcss/vite`.
- **Core scripts**:
  - `dev`, `preview`: Vite dev server and preview.
  - `build`: runs `type-check-only` (`vue-tsc --build --force`) in parallel with `build-only` (`vite build`) via `run-p`.
  - `build:e2e`: builds into `dist-e2e` with `VITE_VALIDATE_RESPONSES`, `VITE_VALIDATE_REQUESTS`, `VITE_CONTRACT_THROW`, `VITE_I18N_PSEUDO` and `VITE_E2E` set.
  - `backend:demo`: runs `scripts/demo/run-backend.ts`.
- **Quality scripts**: `lint` and `lint:fix` (ESLint with `--max-warnings 0` and an 8 GB heap), `prettier:check` and `prettier:fix`, and `check:*` scripts (contracts, pairing, docs-links, architecture via depcruise, workflows, expiry, unpushed). `verify:consistency` chains all of them.
- **Audit scripts** (`audit:*`): design manual, CSS, unused locale keys, shallow code, knip, jscpd, test candidates, check-clean.
- **Test scripts**:
  - `test` runs `test:unit` (Vitest) and then `test:e2e`.
  - `test:e2e` builds the E2E bundle, serves it with `vite preview`, and runs `scripts/e2e/run-shards.ts`.
  - `test:e2e:serial` runs Cypress against the demo backend.
  - Other E2E variants: `:antibot`, `:visual`, `:visual:update`, `:live`, `:dev`.
  - Further families: `test:lighthouse*`, `test:mutation*`, `test:report`.
  - Ports are templated as `{E2E_APP_PORT}` and `{E2E_BACKEND_PORT}`, resolved by `scripts/e2e/with-ports.ts`.
- **Codegen scripts**:
  - `gen:module-registry`, `gen:api` (orval plus several post-processing generators writing to `contracts/rest.generated/`), `gen:asyncapi`, `gen:permission-vocabulary`, `gen:shared-rules`.
  - `regenerate` runs all of them.
- **Docs and containers**: `docs:dev`, `docs:build` and `docs:preview` use VitePress on `docs`. `compose*` scripts wrap `${CONTAINER_ENGINE:-podman} compose`.
- **Aggregate scripts**: `complete` and `complete:fix` run the full lint, format, consistency, build, docs and test pipeline. `complete:light:fix` runs a lighter version that skips the build, the docs build and E2E, and ends with unit tests.
- **Lifecycle hooks**: `postinstall` runs `regenerate`, and `prepare` runs `husky`.

## Relationships
No graph neighbors are listed. The scripts reference files and directories that this page cannot verify: `scripts/**` (tsx tooling), `contracts/` (generated output), `docs/` (VitePress), `src/`, and `tests/e2e/`. They also reference `src/modules/*/tests/e2e/`, `dist-e2e`, and `dist-lighthouse`.

## Notes
- `postinstall` runs `npm run regenerate`, so every `npm install` regenerates the contract and registry files. The generators must work for installation to succeed.
- Default container engine is Podman. Set `CONTAINER_ENGINE` to override it.
- `--max-warnings 0` makes any ESLint warning fail the lint run.
- Antibot and visual E2E specs are excluded from the default Cypress spec glob. Each has its own script. Visual runs disable Umami analytics with a dummy `VITE_UMAMI_SRC`.
- `E2E_SPEC` can override the spec glob in `test:e2e:serial` and `test:e2e:live`.
