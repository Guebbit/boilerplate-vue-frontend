---
source: package.json
source_sha256: 3da6cc4a56414e504a0f2d8f9cf98165ee3262328bb6ca9c40dd7b6e8bf86fc0
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-29T05:47:00.083984+00:00
model: claude-code:claude-sonnet-5-5
---

# package.json

## Purpose
npm manifest for `boilerplate-vue-frontend` (v2.0.0, private, ESM, AGPL-3.0-or-later). It declares the Vue 3 frontend's runtime and dev dependencies. It also holds the npm scripts that drive development, builds, code generation, quality checks, testing, auditing, docs and container tooling.

## Key elements
- **Dev/build scripts**
  - `dev` runs Vite and `preview` serves a build.
  - `build` runs `type-check-only` (`vue-tsc --build --force`) in parallel with `build-only` (`vite build`) via `run-p`.
  - `build:e2e` builds into `dist-e2e` with contract validation, contract-throw and pseudo-i18n env flags.
- **Code generation**
  - `gen:module-registry`, `gen:api` (orval plus several `tsx` post-processors that write into `contracts/rest.generated/`), `gen:asyncapi`, `gen:permission-vocabulary` and `gen:shared-rules`.
  - `regenerate` chains all of them.
  - `postinstall` runs `regenerate`, and `prepare` runs `husky`.
- **Static checks**
  - `lint` and `lint:fix` run ESLint with `--max-warnings 0` and an 8 GB heap. `prettier:check` and `prettier:fix` run Prettier.
  - `check:*` scripts cover contracts, spec pairing, docs links, architecture (dependency-cruiser on `src`), workflows, expiry and unpushed work.
  - `verify:consistency` runs all the `check:*` scripts in sequence.
- **Testing**
  - `test:unit` runs Vitest (`test:unit:ci` adds a JSON report).
  - `test:e2e` builds `dist-e2e`, serves it with `vite preview` and runs `scripts/e2e/run-shards.ts`.
  - Other e2e variants are `test:e2e:serial`, `:antibot`, `:visual`, `:visual:update`, `:live` and `:dev`. Most use `start-server-and-test` with `scripts/e2e/with-ports.ts`, and some start the demo backend (`backend:demo`).
  - Lighthouse (`test:lighthouse*`) and Stryker mutation testing (`test:mutation*`) have their own scripts, including baseline and pull helpers.
  - `test` runs unit then e2e.
- **Audits**
  - `audit:*` scripts cover design capture/plan/check, CSS, unused locale keys, shallow-code candidates, unused code (knip), duplicates (jscpd), test-honesty candidates and `audit:check-clean`.
- **Docs and containers**
  - `docs:dev`, `docs:build` and `docs:preview` run VitePress on `docs`.
  - `compose`, `compose:restart` and `compose:rebuild` wrap `${CONTAINER_ENGINE:-podman} compose`.
- **Aggregates**
  - `complete` runs lint, prettier check, consistency checks, build, docs build and tests.
  - `complete:fix` is the same with auto-fix.
  - `complete:light:fix` auto-fixes, then runs consistency checks, type-check and unit tests only.
- **Dependencies**
  - Runtime stack: Vue 3, vue-router, Pinia, vue-i18n, Vuetify, Tailwind 4, TanStack Vue Query, axios and zod.
  - Also CASL (permissions), Grafana Faro (observability), altcha, zxcvbn-ts, mermaid, driver.js, qrcode, `@guebbit/js-toolkit` and `@guebbit/vue-toolkit`.
  - Dev tooling: ESLint with many plugins, Prettier, Vitest, Cypress, Stryker, orval, AsyncAPI Modelina, dependency-cruiser, knip, jscpd, husky, commitlint, lint-staged, Lighthouse and msw.

## Relationships
No graph neighbors are listed. The scripts reference directories such as `scripts/`, `contracts/`, `docs/`, `src/` and `tests/e2e/`. The tooling configs they imply (Vite, ESLint, orval, etc.) are not visible here.

## Notes
- `npm install` triggers `postinstall` → `regenerate`, so generated contract files are rebuilt on every install.
- The e2e scripts use `{E2E_APP_PORT}` and `{E2E_BACKEND_PORT}` placeholders. These are resolved by `scripts/e2e/with-ports.ts`, not by npm.
- `test:e2e:serial`, `test:e2e:live` and `test:e2e:dev` spawn `backend:demo`, except `test:e2e:live`, which only serves the frontend preview. `test:e2e` runs shards via `run-shards.ts` without starting the backend in the command itself.
- `build:e2e` sets `VITE_VALIDATE_RESPONSES`, `VITE_VALIDATE_REQUESTS` and `VITE_CONTRACT_THROW`, so e2e builds validate API traffic against contracts strictly.
- The visual e2e scripts point Umami analytics at an unreachable local URL so no analytics requests are made during snapshot runs.
- The container engine defaults to Podman unless `CONTAINER_ENGINE` is set.
