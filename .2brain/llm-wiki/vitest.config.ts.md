---
source: vitest.config.ts
source_sha256: aa2a4ef4dc244588baf3e167d0d61a444eee01239e73f1bfc5b4e212ffc331ca
context_sha256: 26ae35d0341d11421762d0362c14ef8cb79ef1ea8e7be7f9000d094632a22b3f
generated_at: 2026-12-29T05:16:18.544654+00:00
model: claude-code:claude-sonnet-5-5
---

# vitest.config.ts

## Purpose
Vitest configuration for the unit and component suite, which runs in jsdom. It takes the app's resolved Vite config and deep-merges the test settings over it. Browser, service-worker and navigation tests belong to Cypress. Vitest does not type-check, so `npm run type-check-only` is the real compile check.

## Key elements
- **Default export**: `mergeConfig(resolvedViteConfig, defineConfig({ test: {...} }))`. It is a plain object, not a function.
- **`resolvedViteConfig`**: `vite.config.ts` exports a function, so it is called with `{ command: 'serve', mode: 'test' }` before merging.
- **`DEPTH_KNOBS` / `depthKnobs`**: an allowlist (`TEST_PROPERTY_RUNS`, `RANDOM_DATA_SEED`). Each value is read from the shell first, then from `.env` through `loadEnv`. Only the set knobs are passed into `test.env`, next to `VITE_API_URL: ''`.
- **Environment**: a custom `jsdom-quiet-css.environment.ts` that filters one class of CSS parser noise. `environmentOptions.jsdom.url` is `https://api.test/`, so the page origin matches the mocked API host. This avoids jsdom CORS failures, since MSW 3 no longer adds CORS headers to mocked responses.
- **Ordering**: `sequence: { shuffle: true, seed: commitSeed() }`, plus `globalSetup` pointing at `order-seed.ts`. Files and tests are shuffled on every run, using a seed derived from the commit.
- **Mock hygiene**: `mockReset`, `restoreMocks`, `unstubEnvs` and `unstubGlobals` are all `true`, so specs need no cleanup calls of their own.
- **Runtime limits**: `maxWorkers: 2` and `testTimeout: 15_000`. `execArgv: ['--no-experimental-webstorage']` stops Node 25+'s own `localStorage` from hiding jsdom's.
- **`include`**: `tests/unit/**`, `tests/cross-cutting/**` and `src/modules/*/tests/**`, all `*.spec.ts`. `exclude` is `configDefaults.exclude`.
- **Other**: `setupFiles` is `tests/support/unit/setup.ts`. `server.deps.inline` covers `@guebbit/vue-toolkit` and `vuetify`. `css: true`, and `root` is the directory of this file.

## Relationships
- **`vite.config.ts`**: the base config. It is invoked as a function and merged under the test settings.
- **`tests/support/unit/order-seed.ts`**: supplies `commitSeed()` for the shuffle seed and also serves as the `globalSetup` file.
- **`vitest.config.mutation.ts`**: merges its own overrides on top of this file's default export, which is why that export must stay an object.
- **`tsconfig.node.json`**: no interaction is visible in this file's content.

## Notes
- The `src/modules/*/tests/**/*.spec.ts` glob keeps a module's specs inside the module. The `e2e/` subfolders there belong to Cypress and are not matched.
- Mocks and stubs created at module scope or in `beforeAll` are reset before the first test. Create them in `beforeEach`.
- The 15 s timeout is there because CI runs on a 4-vCPU runner, where full-page mounts are 3-5x slower than on a developer machine.
- `VITEST_MAX_WORKERS` overrides the worker count.
