---
source: vitest.config.ts
source_sha256: aa2a4ef4dc244588baf3e167d0d61a444eee01239e73f1bfc5b4e212ffc331ca
context_sha256: 26ae35d0341d11421762d0362c14ef8cb79ef1ea8e7be7f9000d094632a22b3f
generated_at: 2026-12-29T06:20:58.138743+00:00
model: claude-code:claude-sonnet-5-5
---

# vitest.config.ts

## Purpose
Vitest configuration for the unit and component suite, which runs in jsdom. It takes the app's resolved Vite config and merges test settings over it. Browser, service-worker and navigation tests belong to Cypress, not here. Vitest strips types without checking them, so a green run does not show that specs compile. `npm run type-check-only` does that check.

## Key elements
- **Default export**: `mergeConfig(resolvedViteConfig, defineConfig({ test: {...} }))`. It is a plain object, so `vitest.config.mutation.ts` can merge on top of it.
- **`resolvedViteConfig`**: `vite.config.ts` exports a function, so it is called with `{ command: 'serve', mode: 'test' }` before merging.
- **`DEPTH_KNOBS`, `depthKnobs`**: an allowlist of `TEST_PROPERTY_RUNS` and `RANDOM_DATA_SEED`. Each value comes from the shell first, then from `.env` via `loadEnv`. The result is injected into worker `env`, and nothing else from `.env` reaches workers.
- **Environment**: a custom `jsdom-quiet-css.environment.ts` that filters one class of CSS parser noise. The jsdom URL is `https://api.test/`, so the page origin matches the mocked API and avoids CORS failures under MSW 3.
- **Sequencing**: `sequence: { shuffle: true, seed: commitSeed() }`, with `order-seed.ts` also registered as a `globalSetup`.
- **Mock hygiene**: `mockReset`, `restoreMocks`, `unstubEnvs` and `unstubGlobals` are all `true`.
- **Resources and timing**: `maxWorkers: 2` and `testTimeout: 15_000`. The comment says CI runners are slow and the 5 s default caused timeouts.
- **`execArgv`**: `--no-experimental-webstorage`, so Node 25+'s own `localStorage` does not hide jsdom's.
- **`include`**: `tests/unit/**`, `tests/cross-cutting/**` and `src/modules/*/tests/**`, all `*.spec.ts`. `exclude` is `configDefaults.exclude`.
- **`server.deps.inline`**: `@guebbit/vue-toolkit` and `vuetify`, because vuetify's ESM build imports raw `.css`.
- **Other**: `css: true`, `setupFiles: tests/support/unit/setup.ts`, `env.VITE_API_URL: ''`, and `root` set to the config's directory.

## Relationships
- **`vite.config.ts`**: the base config, imported as a function and resolved with `command: 'serve'` and `mode: 'test'`.
- **`tests/support/unit/order-seed.ts`**: `commitSeed()` supplies the shuffle seed, and the same file runs as a `globalSetup`.
- **`vitest.config.mutation.ts`**: merges its own overrides on top of this file's default export.
- **`tsconfig.node.json`**: no interaction is visible in this file's content.

## Notes
- Mocks are reset before every test. A `vi.fn()` or spy set up at module scope or in `beforeAll` loses its behavior before the first test, so create them in `beforeEach`.
- Test order is shuffled on every run. The seed derives from the commit and is printed first.
- `VITEST_MAX_WORKERS` overrides the two-worker limit.
- Module specs live inside `src/modules/<name>/tests/`. The `e2e/` subfolder there belongs to Cypress, not Vitest. The `include` glob draws that line.
