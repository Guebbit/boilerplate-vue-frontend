---
source: vitest.config.ts
source_sha256: b07a65f31d526dc94d19aea9a18cfd7505115f7d4e84ec6705bf865942b0e2b5
context_sha256: 26ae35d0341d11421762d0362c14ef8cb79ef1ea8e7be7f9000d094632a22b3f
generated_at: 2026-12-19T04:51:03.765523+00:00
model: claude-code:claude-sonnet-5-5
---

# vitest.config.ts

## Purpose
Vitest configuration for the unit and component suite, which runs in jsdom. It takes the app's resolved Vite config and merges the test settings over it. Browser, service-worker and navigation tests belong to Cypress, not here. Vitest strips types without checking them, so a passing run does not mean the code compiles. `npm run type-check-only` does that check.

## Key elements
- **`resolvedViteConfig`**: calls the function exported by `vite.config.ts` with `{ command: 'serve', mode: 'test' }`. `mergeConfig` needs plain objects, and this keeps the default export an object.
- **`DEPTH_KNOBS` / `depthKnobs`**: an allowlist (`TEST_PROPERTY_RUNS`, `RANDOM_DATA_SEED`). Values come from the shell first, then from `.env` via `loadEnv`. They are passed to workers through `test.env`. Nothing else from `.env` reaches the workers.
- **Default export**: `mergeConfig(resolvedViteConfig, defineConfig({ test: {...} }))`.
- **Notable `test` settings**:
  - `environment` is a custom jsdom environment, `jsdom-quiet-css.environment.ts`, which filters one class of CSS parser noise.
  - `environmentOptions.jsdom.url` is `http://api.test/`. The page origin matches the mocked API origin, which avoids CORS failures in jsdom's XHR now that MSW 3 no longer adds CORS headers to mocked answers.
  - `setupFiles` is `tests/support/unit/setup.ts`.
  - `sequence` has `shuffle: true` and `seed: commitSeed()`. Files and tests run in a shuffled order, with the seed taken from the commit.
  - `globalSetup` is `tests/support/unit/order-seed.ts`.
  - `maxWorkers` is 2. `VITEST_MAX_WORKERS` overrides it.
  - `execArgv` is `--no-experimental-webstorage`, so jsdom's `localStorage`/`sessionStorage` are used on Node 25+.
  - `env` sets `VITE_API_URL: ''` plus the depth knobs.
  - `mockReset`, `restoreMocks`, `unstubEnvs` and `unstubGlobals` are all `true`.
  - `testTimeout` is 15 000 ms, because CI runners are slower.
  - `include` covers `tests/unit/**`, `tests/cross-cutting/**` and `src/modules/*/tests/**`, restricted to spec files.
  - `exclude` is `configDefaults.exclude`.
  - `server.deps.inline` is `@guebbit/vue-toolkit` and `vuetify`. Vuetify's ESM build imports raw `.css`.
  - `css` is `true`.
  - `root` is the config file's directory.

## Relationships
- **`vite.config.ts`**: the base config, imported and called as a function, then merged with the test settings.
- **`tests/support/unit/order-seed.ts`**: provides `commitSeed()`, which this file calls to set the shuffle seed. The same file is also registered as a `globalSetup` file.
- **`vitest.config.mutation.ts`**: merges its own overrides on top of this file's default export, which is why the export is an object and not a function.
- **`tsconfig.node.json`**: no direct interaction is visible in this file.

## Notes
- Mocks are reset before every test. A `vi.fn()` given its behaviour at module scope or in `beforeAll` loses it, and spies or stubs made there are undone before the first test. Create them in `beforeEach`. No spec needs its own cleanup call.
- Test order is shuffled on every run, so specs must not depend on order.
- `src/modules/*/tests/e2e/` belongs to Cypress. The `include` glob only matches spec files, and `tsconfig.vitest.json` excludes that subfolder.
