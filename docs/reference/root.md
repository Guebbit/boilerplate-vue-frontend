---
type: reference
audience: [developer]
---

# Repository Root

Files with no directory above them. Almost every one is a tool's entry point, sitting at the root
because the tool looks for it there by name.

::: tip Also at the root, explained elsewhere
The REST and realtime specs, the Orval config and the Spectral ruleset are on
[Contracts](./contracts.md). The compose files and `.dockerignore` are on [Ops & Assets](./ops.md).
:::

---

## The way in

| File              | What it is                                                                                                                                                                                                                       | Read next                                          |
| ----------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------- |
| `README.md`       | The repository's front door: what this boilerplate is, the commands that get it running, and where the docs live.                                                                                                                | [Getting Started](../build/run-locally.md)         |
| `ARCHITECTURE.md` | A one-page map: the codemap, how a module plugs in, the invariants and boundaries, each linking the `docs/` page that owns it. Lists no module.                                                                                  | [Architecture](../understand/architecture.md)      |
| `CONTRIBUTING.md` | The short path from idea to commit: the commit format, explicit-path staging, the gate ladder, and writing a new dependency down.                                                                                                | [Testing and docs](../build/testing-and-docs.md)   |
| `index.html`      | Vite's HTML entry point, and the only hand-written HTML in the app. Holds the favicon links and the `<div id="app">` the Vue app mounts into.                                                                                    | [Runtime](../understand/runtime.md)                |
| `.env-example`    | The template for `.env`, one commented line per variable. `.env` itself is git-ignored, so this file is the only record of which variables exist — and in a Vite app the `VITE_` prefix decides what reaches the browser bundle. | [Environment Variables](../operate/environment.md) |
| `LICENSE`         | The licence this boilerplate is published under.                                                                                                                                                                                 | —                                                  |

## Build and TypeScript

| File                    | What it is                                                                                                                                                                                                                                                                                          | Read next                                                                                   |
| ----------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------- |
| `package.json`          | Dependencies and the script surface. Every workflow in this repo is an `npm run` here.                                                                                                                                                                                                              | [Package Dependencies](./package-dependencies.md) · [Package Scripts](./package-scripts.md) |
| `package-lock.json`     | The resolved dependency tree, exact versions and integrity hashes. Committed so every machine and CI runner installs the same bytes. Never hand-edited.                                                                                                                                             | [Package Dependencies](./package-dependencies.md)                                           |
| `vite.config.ts`        | The build: the Vue, Vuetify and Tailwind plugins, the `@` path alias, the dev-server port, the `base` sub-path (`VITE_APP_BASE_URL`) and which `VITE_` variables are exposed. There is no dev-server proxy: the browser talks to `VITE_API_URL` directly, which is what CORS on the backend is for. | [Runtime](../understand/runtime.md)                                                         |
| `tsconfig.json`         | The solution file — it holds no settings of its own, only project references to the four below. Splitting them is what lets browser code, Node tooling and two test runners each have the lib and module settings they need.                                                                        | [Architecture](../understand/architecture.md)                                               |
| `tsconfig.app.json`     | The browser bundle: `src/`, DOM libs, the strict settings the app is written against.                                                                                                                                                                                                               | [Architecture](../understand/architecture.md)                                               |
| `tsconfig.node.json`    | The tooling that runs in Node rather than the browser — the Vite and Vitest configs, `scripts/`, and `src/ui/vuetify/theme.ts`, which the design policy reads.                                                                                                                                      | [Package Scripts](./package-scripts.md)                                                     |
| `tsconfig.vitest.json`  | The unit and component suite: jsdom types on top of the app's settings.                                                                                                                                                                                                                             | [Unit Testing](../build/unit-testing.md)                                                    |
| `tsconfig.cypress.json` | The browser suites, whose globals (`cy`, `Cypress`) exist in no other project.                                                                                                                                                                                                                      | [Component Testing](../build/component-testing.md) · [Live E2E](../build/live-e2e.md)       |

## Lint and format

| File                | What it is                                                                                                                                                                                                                                                                    | Read next                                     |
| ------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------- |
| `eslint.config.ts`  | The flat config: the tier import boundaries, the Vue and TypeScript rule sets, the design block (Tailwind classes, `local/theme-token`, unused-disable reporting) and the `no-console` ban that makes `src/infrastructure/utils/logger.ts` the only file allowed to touch it. | [Architecture](../understand/architecture.md) |
| `.prettierrc`       | Formatting: four-space tabs, single quotes, semicolons, 100 columns, no trailing commas.                                                                                                                                                                                      | [Package Scripts](./package-scripts.md)       |
| `.prettierignore`   | What Prettier must not touch — build output, Stryker's `reports/`, the backend-owned `openapi.yaml`, and `contracts/authorization-keys.generated.yaml`, which is hash-compared. Generated code is gitignored, which Prettier skips.                                           | [Contracts](./contracts.md)                   |
| `.commitlintrc.cjs` | Conventional commits with the stock types (`config-conventional`). `.husky/commit-msg` runs it on every commit.                                                                                                                                                               | [Scripts & Hooks](./scripts.md)               |

## Test runners

| File                        | What it is                                                                                                                                                                               | Read next                                                                                     |
| --------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------- |
| `vitest.config.ts`          | The unit and component suite — everything that can run in jsdom: pure functions, stores, composables, and single components mounted with `@vue/test-utils`.                              | [Unit Testing](../build/unit-testing.md) · [Testing (overview)](../build/testing-and-docs.md) |
| `vitest.config.mutation.ts` | The same run as Stryker drives it. Extends the base config with the parts that make no sense per-mutant removed.                                                                         | [Mutation Testing](../build/mutation-testing.md)                                              |
| `cypress.config.ts`         | Every suite that needs a real browser. Two profiles over one set of specs: the specs do not know which backend they are talking to, and `cy.restore()` branches on a `liveProfile` flag. | [Component Testing](../build/component-testing.md) · [Live E2E](../build/live-e2e.md)         |

## Mutation testing

| File                               | What it is                                                                                                                                                                        | Read next                                                                            |
| ---------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------ |
| `stryker.config.json`              | Which files are mutated, the concurrency, and the incremental settings.                                                                                                           | [Mutation Testing](../build/mutation-testing.md)                                     |
| `lighthouse-baseline.json`         | The Lighthouse timing baseline: medians per case, taken in the pinned CI image. A report, never a gate; it only ever improves. Absent until the first measured nightly is pulled. | [Lighthouse](../build/lighthouse.md#baseline-and-ratchet)                            |
| `mutation-baseline.json`           | The per-file ratchet's record: what each file scored on a real run. A drop fails the check; an improvement is rewritten upward.                                                   | [Mutation Testing](../build/mutation-testing.md)                                     |
| `reports/stryker-incremental.json` | **Not committed** — `.gitignore` excludes `reports/*`. It is Stryker's per-mutant cache: a local run reuses its own copy, and the GitHub runs start with no cache.                | [Incremental mode](../build/mutation-testing-speed.md#incremental-mode-—-what-it-is) |

## Git

| File         | What it is                                                                                                                    | Read next                                        |
| ------------ | ----------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------ |
| `.gitignore` | What never gets committed: dependencies, build output, `.env`, and everything a test or mutation run writes under `reports/`. | [Mutation Testing](../build/mutation-testing.md) |
