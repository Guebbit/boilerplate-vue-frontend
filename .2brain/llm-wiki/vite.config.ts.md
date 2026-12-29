---
source: vite.config.ts
source_sha256: 856422e52c869596eafe270fcb3a88d28894974a43ef980bfd92090fbb84ee3d
context_sha256: 927f3f003f8845989a52d4fe44c7ba3f9566b278d1bdece494e8343ee10be4fd
generated_at: 2026-12-29T06:20:49.259421+00:00
model: claude-code:claude-sonnet-5-5
---

# vite.config.ts

## Purpose
Vite configuration for the Vue 3 frontend. It takes a function of `mode` and sets the base URL, dev server behaviour, plugins, path aliases and production build options. It also defines the compile-time `__APP_VERSION__` constant and holds two small inline plugins.

## Key elements
- **`packageVersion`**: reads `version` from `package.json` once with `readFileSync`. It avoids `resolveJsonModule`, which would pull the whole file into the type graph.
- **`base`**: taken from `VITE_APP_BASE_URL` via `loadEnv`, and falls back to `/`.
- **`define.__APP_VERSION__`**: the JSON-stringified package version.
- **`server`**:
  - `port` comes from `VITE_APP_PORT` and defaults to `8080`.
  - `strictPort: true`, so the server fails instead of moving to another port.
  - `warmup.clientFiles` pre-transforms `src/main.ts`, the layouts, the views, and the per-module views.
- **Inline plugin `brand-index-html`**: a `transformIndexHtml` hook that replaces `%APP_NAME%` in `index.html` with `VITE_APP_NAME`, defaulting to `Guebbit`. It escapes `&`, `<` and `"`, and uses a function replacer so `$` patterns are not interpreted.
- **Inline plugin `dev-empty-runtime-config`**: applies only when serving (`apply: 'serve'`). It answers `GET <base>config.js` with an empty JavaScript response, ignoring any query string.
- **Third-party plugins**:
  - `vue` treats `altcha-widget` as a custom element.
  - `vuetify` runs with `autoImport: true`.
  - `tailwindcss` is the `@tailwindcss/vite` plugin.
  - `vueDevTools` is omitted when `mode === 'test'`. Otherwise its editor comes from `LAUNCH_EDITOR`, defaulting to `webstorm`.
- **`resolve.alias`**:
  - `@` maps to `src` and `@types` to `src/types`.
  - The `@api/*` aliases (`schemas`, `error-codes`, `routes`, `route-hints`, `upload-types`, `permission-vocabulary`) map into `contracts/rest.generated/`. The exception is `permission-vocabulary`, which maps to `contracts/permission-vocabulary.generated`.
  - Plain `@api` maps to `contracts/rest.generated/index`.
- **`build`**:
  - `sourcemap: 'hidden'` writes source maps but does not reference them from the chunks.
  - `rolldownOptions.treeshake.moduleSideEffects` marks `.vue` files as side-effect free.
  - `codeSplitting` puts `@guebbit/vue-toolkit` in its own chunk, `guebbit-vue-toolkit`.

## Relationships
- `vitest.config.ts` is the related test configuration. This file has special handling for `mode === 'test'`, where it skips `vueDevTools`, so the two are connected through test mode. The file doesn't show how `vitest.config.ts` uses it.
- The `dev-empty-runtime-config` plugin stands in for `config.js`. In production, `docker/docker-entrypoint.d/40-generate-runtime-config.sh` is the only writer of that file.
- The server port is shared with the compose publish setting (`${VITE_APP_PORT}:${VITE_APP_PORT}`), and the e2e scripts override it with `--port` / `E2E_APP_PORT`.

## Notes
- **Alias order matters.** Vite matches string aliases in declaration order, using both the exact key and the key plus `/` as a prefix. The specific `@api/...` entries must therefore stay before plain `@api`.
- **Environment lookups.** `loadEnv(mode, process.cwd(), 'VITE_')` reads both `.env` files and `process.env`, so the config works on the host and in the container.
- **Headless e2e.** Headless e2e scripts build once and serve with `vite preview`. The `warmup` setting mainly helps the human-driven dev loop.
- **Stryker.** `vueDevTools` is excluded in test mode partly because its path resolution breaks under Stryker's sandboxed project copy.
