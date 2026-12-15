---
source: vitest.config.ts
source_sha256: 624bccecd4c461b9c25476e4068f4cc009a2c294b68bd1a47364c889ccfd7e81
context_sha256: 06e8d72f1093940d4077ddcaa4912b2c8cc87e78d4eb721716a62e9d2ba4e6ca
generated_at: 2026-12-14T12:50:04.415541+00:00
model: claude-code:claude-sonnet-5-5
---

# vitest.config.ts

## Purpose
Vitest configuration for the unit and component suite. It takes the app's resolved Vite config and merges test settings over it, so tests run in jsdom with the same plugins and aliases as the app. Browser, service-worker and navigation tests belong to Cypress. Mutation testing layers its own overrides on top of this file.

## Key elements
- **Default export**: `mergeConfig(resolvedViteConfig, defineConfig({ test: {...} }))`. It is a plain object, not a function.
- **`resolvedViteConfig`**: `vite.config.ts` exports a function, so it is called with `{ command: 'serve', mode: 'test' }` before merging.
- **`DEPTH_KNOBS` / `depthKnobs`**: an allowlist of `TEST_PROPERTY_RUNS` and `RANDOM_DATA_SEED`. Values come from the shell first, then `.env` (read with `loadEnv`). They are passed to workers through `test.env`, and nothing else from `.env` reaches them.
- **Environment**: uses the custom `tests/support/unit/jsdom-quiet-css.environment.ts`, which is jsdom with one class of CSS parser noise filtered out. The jsdom URL is `http://api.test/`, so the page shares the API's origin and avoids CORS failures.
- **Setup**: `tests/support/unit/setup.ts`.
- **Mock hygiene**: `mockReset`, `restoreMocks`, `unstubEnvs` and `unstubGlobals` are all `true`.
- **Limits**: `maxWorkers: 2` and `testTimeout: 15_000`.
- **`include`**:
  - `tests/unit/**/*.spec.ts`
  - `tests/cross-cutting/**/*.spec.ts`
  - `src/modules/*/tests/**/*.spec.ts`
- **`exclude`**: `configDefaults.exclude`.
- **`server.deps.inline`**: `@guebbit/vue-toolkit` and `vuetify`. Vuetify's ESM build ships raw `.css` imports.
- **Other**: `css: true`, `execArgv: ['--no-experimental-webstorage']`, `env.VITE_API_URL: ''`, and `root` set to the config's directory.

## Relationships
- **`vite.config.ts`**: imported and called, and its result is the base for the merge. It reads `VITE_APP_PORT` through `loadEnv`.
- **`vitest.config.mutation.ts`**: merges its overrides on top of this file's default export, which is why that export must stay an object.
- **`tsconfig.node.json`**: no interaction is visible in this file's content.

## Notes
- Vitest does not type-check. A green run does not prove a spec compiles, so use `npm run type-check-only`.
- The mock reset options run before every test. Spies, stubs and `vi.fn()` behaviour set at module scope or in `beforeAll` are wiped before the first test, so create them in `beforeEach`.
- `maxWorkers` is capped at 2 (the default scales with CPU count), and `VITEST_MAX_WORKERS` overrides it.
- The 15 s timeout exists because CI runs on a 4-vCPU runner where full-page mounts are 3–5x slower.
- `--no-experimental-webstorage` stops Node 25+'s built-in `localStorage` from shadowing jsdom's.
- MSW 3 no longer adds CORS headers to mocked responses, which is why the jsdom origin matches the API.
- Module specs live inside `src/modules/<name>/tests/`. The `e2e/` subfolder there belongs to Cypress and is not matched by the `include` glob.
