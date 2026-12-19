---
source: package.json
source_sha256: 5cec0ea9677232e60c1ee7bd9904b73e477a91310e959b06923f06c2c1fe323e
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-19T04:20:19.504918+00:00
model: claude-code:claude-sonnet-5-5
---

# package.json

## Purpose
The npm manifest for `boilerplate-vue-frontend` (v3.0.0, private, ESM, AGPL-3.0-or-later). It declares the Vue 3 + Vuetify frontend's dependencies and the npm scripts for development, building, linting, contract code generation, testing, auditing and docs.

## Key elements
- **Dev and build scripts**
  - `dev`, `preview`: run Vite.
  - `build`: runs `type-check-only` (`vue-tsc --build --force`) in parallel with `build-only` (`vite build`) via `run-p`.
  - `build:e2e`: builds to `dist-e2e` with the `VITE_VALIDATE_RESPONSES`, `VITE_VALIDATE_REQUESTS`, `VITE_CONTRACT_THROW` and `VITE_I18N_PSEUDO` flags set.
  - `backend:demo`: starts a demo backend with `tsx scripts/demo/run-backend.ts`.
- **Quality gates**
  - `lint` and `lint:fix`: ESLint with an 8 GB heap and `--max-warnings 0`. `lint:fix` also passes `--prune-suppressions`.
  - `prettier:check` and `prettier:fix`.
  - `check:*`: contracts, spec pairing, docs links, architecture (dependency-cruiser on `src`), workflows, expiry and unpushed commits.
  - `verify:consistency`: runs all the `check:*` scripts in sequence.
- **Audits**: `audit:*` scripts cover design-manual capture/plan/check, CSS, unused locale keys, shallow-module candidates, unused code (knip), duplicates (jscpd), test-honesty candidates, check-clean and tier-parity.
- **Tests**
  - `test:unit` and `test:unit:ci`: Vitest. The CI variant also writes a JSON report.
  - `test:e2e` and its variants (`serial`, `antibot`, `visual`, `visual:update`, `live`, `dev`): Cypress against a Vite preview server. They use `scripts/e2e/with-ports.ts` and `start-server-and-test`, with `{E2E_APP_PORT}` and `{E2E_BACKEND_PORT}` placeholders.
  - `test:lighthouse*`: Lighthouse run, baseline update and baseline pull.
  - `test:mutation*`: Stryker run, diff, baseline check, baseline update and report pull.
  - `test:report`: reports test results.
- **Code generation**
  - `gen:module-registry`.
  - `gen:api`: runs `orval`, then several post-processing scripts that write generated schema, operation-module, error-code, route-table and upload-type files into `contracts/rest.generated/`.
  - `gen:asyncapi`, `gen:permission-vocabulary` and `gen:shared-rules`.
  - `regenerate`: runs all the generators.
- **Docs**: `docs:dev`, `docs:build` and `docs:preview` use VitePress on `docs`.
- **Containers**: `compose` uses `${CONTAINER_ENGINE:-podman} compose`. `compose:restart` and `compose:rebuild` build on it.
- **Aggregates**: `complete` runs lint, prettier check, consistency checks, build, docs build and tests. `complete:fix` is the same with the fixing variants of lint and prettier. `complete:light:fix` swaps the build, docs build and tests for a type-check and unit tests.
- **Lifecycle hooks**: `postinstall` runs `regenerate`. `prepare` runs `husky`.
- **Dependencies**: Vue 3, vue-router, pinia, vuetify, vue-i18n, `@tanstack/vue-query`, axios, zod, `@casl/ability`, tailwindcss, mermaid, Grafana Faro, altcha, zxcvbn-ts, driver.js, lodash-es, lucide-vue-next and the `@guebbit` toolkits.
- **Dev dependencies**: Vite and Vue plugins, ESLint with many plugins, Vitest, Cypress, Stryker, orval, knip, jscpd, dependency-cruiser, Lighthouse, commitlint, husky, lint-staged, msw and fast-check. The listing is cut off partway through the dev dependencies.

## Relationships
No graph neighbors are listed. The scripts reference these paths:
- `scripts/` holds the `tsx` tooling for contracts, e2e, audit, lighthouse, mutation, CI and docs.
- `contracts/` receives the generated REST, AsyncAPI and permission-vocabulary outputs.
- `dist-e2e` and `dist-lighthouse` are build output directories.
- `docs/` is the VitePress site root.
- `src/modules/*/tests/e2e` and `tests/e2e/specs` hold the Cypress specs.

## Notes
- `npm install` triggers `postinstall`, which runs `regenerate` and all the generators. The generated contract files therefore depend on the install step.
- `build` type-checks and builds in parallel, and extra arguments are forwarded to `build-only`.
- E2E ports are templated as `{E2E_APP_PORT}` and `{E2E_BACKEND_PORT}`, resolved by `scripts/e2e/with-ports.ts`.
- Spec filtering follows the filename suffixes `*.antibot.cy.ts` and `*.visual.cy.ts`. The default and live e2e runs exclude both, and the serial run excludes only antibot.
- `test:e2e` runs `scripts/e2e/run-shards.ts` against the preview server alone, with no `backend:demo` start. `test:e2e:serial` starts the demo backend explicitly.
- `compose` defaults to Podman unless `CONTAINER_ENGINE` is set.
- Several dependencies are pinned with `~` or exact versions, for example vuetify, driver.js, cypress and lighthouse.
