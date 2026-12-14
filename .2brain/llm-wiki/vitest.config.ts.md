---
source: vitest.config.ts
source_sha256: 624bccecd4c461b9c25476e4068f4cc009a2c294b68bd1a47364c889ccfd7e81
context_sha256: 06e8d72f1093940d4077ddcaa4912b2c8cc87e78d4eb721716a62e9d2ba4e6ca
generated_at: 2026-12-14T09:33:34.890989+00:00
model: claude-code:claude-sonnet-5-5
---

# vitest.config.ts

## Purpose
Configuration for the unit and component test suite, which runs in jsdom. It takes the app's resolved Vite config and merges Vitest-specific settings over it. Browser, service-worker and navigation tests belong to Cypress, not here.

## Key elements
- **Default export**: `mergeConfig(resolvedViteConfig, defineConfig({ test: {...} }))`. It is a plain object, not a function.
- **`resolvedViteConfig`**: `vite.config.ts` exports a function, so it is called with `{ command: 'serve', mode: 'test' }` before merging.
- **`DEPTH_KNOBS` / `depthKnobs`**: an allowlist (`TEST_PROPERTY_RUNS`, `RANDOM_DATA_SEED`) read from `process.env` first, then from `.env` via `loadEnv`. Only these are forwarded to workers through `test.env`.
- **Environment**: a custom environment, `tests/support/unit/jsdom-quiet-css.environment.ts`. It is jsdom with one class of parser noise filtered out. `environmentOptions.jsdom.url` is `http://api.test/`, which makes the page origin the same as the API's.
- **Setup and workers**: `setupFiles` is `tests/support/unit/setup.ts`, and `maxWorkers` is 2. `execArgv` is `--no-experimental-webstorage`.
- **Test env**: `env.VITE_API_URL` is `''`, so a local `.env` cannot point it at a dev backend.
- **Mock hygiene**: `mockReset`, `restoreMocks`, `unstubEnvs` and `unstubGlobals` are all `true`.
- **`testTimeout`**: 15 s.
- **`include`**: `tests/unit/**/*.spec.ts`, `tests/cross-cutting/**/*.spec.ts` and `src/modules/*/tests/**/*.spec.ts`. `exclude` is Vitest's `configDefaults.exclude`.
- **`server.deps.inline`**: `@guebbit/vue-toolkit` and `vuetify`. Vuetify's ESM build has raw `.css` imports.
- **Other settings**: `css: true`, and `root` is the directory containing this file.

## Relationships
- **`vite.config.ts`**: imported and called to get the base config that the test settings are merged onto.
- **`vitest.config.mutation.ts`**: merges its own overrides on top of this file's default export. This is why the export must stay an object.
- **`tsconfig.node.json`**: no interaction is visible in this file's content.

## Notes
- Vitest does not type-check. A passing run does not mean specs compile; use `npm run type-check-only`.
- Mocks are reset before every test. Spies, stubs and `vi.fn()` behaviour set at module scope or in `beforeAll` are wiped, so create them in `beforeEach`.
- The origin is `http://api.test/` because jsdom's XHR enforces CORS. Since MSW 3, mocked responses no longer get CORS headers added, so cross-origin calls would fail.
- `--no-experimental-webstorage` stops Node 25+'s built-in `localStorage` from shadowing jsdom's.
- The `maxWorkers: 2` default can be overridden with `VITEST_MAX_WORKERS`.
- The 15 s timeout exists because CI runs on 4-vCPU runners, where page specs take 3-5x longer.
- Module specs live in `src/modules/<name>/tests/`, and cross-domain specs live under `tests/`. The `e2e/` subfolders inside module test directories belong to Cypress and are not matched by `include`.
