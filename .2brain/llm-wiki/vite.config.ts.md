---
source: vite.config.ts
source_sha256: 856422e52c869596eafe270fcb3a88d28894974a43ef980bfd92090fbb84ee3d
context_sha256: 927f3f003f8845989a52d4fe44c7ba3f9566b278d1bdece494e8343ee10be4fd
generated_at: 2026-12-29T05:16:09.795726+00:00
model: claude-code:claude-sonnet-5-5
---

# vite.config.ts

## Purpose
Vite configuration for the Vue 3 app. It exports a mode-aware `defineConfig` that sets the base URL, dev server, plugins, path aliases, and build and chunking behaviour. It also bakes in several environment-driven and dev-only conveniences.

## Key elements
- **`packageVersion`**: reads `version` from `package.json` with `readFileSync`, which avoids `resolveJsonModule`. It is exposed to the app as the `__APP_VERSION__` define.
- **`base`**: taken from `VITE_APP_BASE_URL` via `loadEnv`, falling back to `/`.
- **`server`**:
  - `port` comes from `VITE_APP_PORT` and defaults to 8080.
  - `strictPort: true` makes the server fail instead of hopping to another port.
  - `warmup.clientFiles` pre-transforms `src/main.ts`, the layouts, the views, and the per-module views.
- **Inline plugin `brand-index-html`**: replaces `%APP_NAME%` in `index.html` with `VITE_APP_NAME` (default `Guebbit`). The value is HTML-escaped for `&`, `<` and `"`.
- **Inline plugin `dev-empty-runtime-config`**: applies only when serving. It answers `GET <base>config.js` with an empty JavaScript response, ignoring any query string.
- **Third-party plugins**:
  - `vue`, with `altcha-widget` registered as a custom element.
  - `vuetify` with `autoImport`.
  - `tailwindcss`.
  - `vueDevTools`, with `launchEditor` taken from `LAUNCH_EDITOR` (default `webstorm`). It is omitted when `mode === 'test'`.
- **`resolve.alias`**:
  - `@` maps to `src`, and `@types` maps to `src/types`.
  - `@api/schemas`, `@api/error-codes`, `@api/routes`, `@api/route-hints`, `@api/upload-types` and `@api/permission-vocabulary` map to files under `contracts/`.
  - A bare `@api` maps to `contracts/rest.generated/index`.
- **`build`**:
  - `sourcemap: 'hidden'` writes source maps without referencing them from the chunks.
  - `rolldownOptions.treeshake.moduleSideEffects` marks `.vue` files as side-effect free.
  - `codeSplitting` puts `@guebbit/vue-toolkit` in its own `guebbit-vue-toolkit` chunk.

## Relationships
- `vitest.config.ts` is the related config file. The `mode === 'test'` check that skips `vueDevTools` indicates the config is also used under a test mode, for example by Stryker's sandboxed copy. This file does not import `vitest.config.ts`.
- The `@api/*` aliases point at generated files in `contracts/rest.generated/` and `contracts/permission-vocabulary.generated`.
- The `dev-empty-runtime-config` plugin stands in for `config.js`, which `docker/docker-entrypoint.d/40-generate-runtime-config.sh` writes in the production image.

## Notes
- The more specific `@api/*` aliases must be declared before `@api`. Vite matches string aliases in declaration order, by exact key or `key + '/'` prefix, so `@api` would otherwise shadow them.
- A `--port` on the command line overrides the configured port. The e2e scripts use this to run on `E2E_APP_PORT`.
- The port is defined here so the compose port publish and the dev server cannot disagree. `loadEnv` reads both `.env` and `process.env`, so the setting works on the host and in the container.
- The comments say headless e2e scripts build once and serve with `vite preview`. The warmup only benefits the human-driven dev loop.
