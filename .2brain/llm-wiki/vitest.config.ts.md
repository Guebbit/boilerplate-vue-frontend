---
source: vitest.config.ts
source_sha256: b07a65f31d526dc94d19aea9a18cfd7505115f7d4e84ec6705bf865942b0e2b5
context_sha256: 26ae35d0341d11421762d0362c14ef8cb79ef1ea8e7be7f9000d094632a22b3f
generated_at: 2026-12-19T06:50:31.458738+00:00
model: claude-code:claude-sonnet-5-5
---

# vitest.config.ts

## Purpose
Vitest configuration for the unit and component suite, which runs in jsdom. It takes the app's resolved Vite config and merges the test settings over it. Browser, service-worker and navigation tests belong to Cypress. Mutation testing layers its own overrides on top of this file.

## Key elements
- **`resolvedViteConfig`**: calls the function exported by `vite.config.ts` with `{ command: 'serve', mode: 'test' }`. This gives `mergeConfig` a plain object.
- **`DEPTH_KNOBS` / `depthKnobs`**: an allowlist of `TEST_PROPERTY_RUNS` and `RANDOM_DATA_SEED`. Each value is read from the shell first, then from `.env` via `loadEnv`. Only these variables reach test workers, and they are passed through `test.env`.
- **Default export**: `mergeConfig(resolvedViteConfig, defineConfig({ test: {...} }))`. It is an object, not a function.
- **Notable `test` settings**:
  - `environment`: a custom jsdom environment, `tests/support/unit/jsdom-quiet-css.environment.ts`, which filters one class of CSS parser noise.
  - `environmentOptions`: sets the jsdom URL to `http://api.test/`, so the page origin matches the API origin and avoids CORS failures with MSW 3.
  - `setupFiles` and `globalSetup`: `tests/support/unit/setup.ts` and `tests/support/unit/order-seed.ts`.
  - `sequence`: `shuffle: true` with `seed: commitSeed()`.
  - `maxWorkers`: 2.
  - `execArgv`: `--no-experimental-webstorage`.
  - `env`: `VITE_API_URL: ''` plus the depth knobs.
  - `mockReset`, `restoreMocks`, `unstubEnvs` and `unstubGlobals`: all `true`.
  - `testTimeout`: 15 000 ms.
  - `include`: `tests/unit/**`, `tests/cross-cutting/**` and `src/modules/*/tests/**`, all `*.spec.ts`.
  - `exclude`: `configDefaults.exclude`.
  - `server.deps.inline`: `@guebbit/vue-toolkit` and `vuetify`.
  - `css`: `true`.
  - `root`: the directory containing this file.

## Relationships
- **`vite.config.ts`**: the base config. It is a function (it reads `VITE_APP_PORT` through `loadEnv`), so it is called here before merging.
- **`tests/support/unit/order-seed.ts`**: used two ways. `commitSeed()` is imported to seed the shuffle, and the file is also registered as a `globalSetup`.
- **`vitest.config.mutation.ts`**: merges its overrides on top of this file's default export, which is why that export is an object.
- **`tsconfig.node.json`**: no interaction is visible in this file.

## Notes
- Vitest does not type-check. A green run does not mean the specs compile, so use `npm run type-check-only`.
- Every run shuffles files and tests by a seed derived from the commit, which is printed first.
- The mock settings run before every test (`mockReset`, `restoreMocks`, `unstubEnvs`, `unstubGlobals`). Create spies and stubs in `beforeEach`. Ones made at module scope or in `beforeAll` are undone before the first test, and a `vi.fn()` given its behaviour there loses it.
- Node 25+ ships its own `localStorage` global, which stops jsdom's from being installed. The `--no-experimental-webstorage` flag turns it off.
- `maxWorkers: 2` is meant for the pre-commit path. `VITEST_MAX_WORKERS` overrides it.
- The 15 s timeout accounts for CI on a 4-vCPU runner, where full-page mounts are 3-5x slower.
- Module specs live in `src/modules/<name>/tests/`. Its `e2e/` subfolder belongs to Cypress and is not matched by the `include` globs.
