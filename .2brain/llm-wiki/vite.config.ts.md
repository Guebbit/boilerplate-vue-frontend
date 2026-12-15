---
source: vite.config.ts
source_sha256: 1259415ba63ca7b175a16329ee9e2448002c794707f6cb6d1721d5c771147916
context_sha256: 927f3f003f8845989a52d4fe44c7ba3f9566b278d1bdece494e8343ee10be4fd
generated_at: 2026-12-14T12:49:42.390868+00:00
model: claude-code:claude-sonnet-5-5
---

# vite.config.ts

## Purpose
Vite configuration for the Vue 3 front-end app. It sets the base URL, dev-server port and warmup, a few small inline plugins, path aliases to generated API contracts, and production build options (hidden source maps, a dedicated toolkit chunk). The config is a function of `mode`.

## Key elements
- **`packageVersion`**: Reads `version` from `package.json` once with `readFileSync`. The code avoids `resolveJsonModule` so the whole file stays out of the type graph. It is exposed to app code as the `__APP_VERSION__` define.
- **`base`**: Taken from `VITE_APP_BASE_URL` via `loadEnv`, defaulting to `/`.
- **`server`**:
  - `port` comes from `VITE_APP_PORT` (default `8080`). It lives here so the compose port publish and the dev server can't disagree. A `--port` CLI flag still overrides it, and the e2e scripts use that.
  - `strictPort: true` makes Vite fail instead of hopping to another port.
  - `warmup.clientFiles` pre-transforms `src/main.ts`, the layouts, the views, and the per-module views at startup.
- **Inline plugin `brand-index-html`**: Replaces `%APP_NAME%` in the HTML with `VITE_APP_NAME` (default `Guebbit`). The value is HTML-escaped for `&`, `<` and `"`, and the replacer is a function so `$&`-style patterns aren't interpreted.
- **Inline plugin `dev-empty-runtime-config`** (`apply: 'serve'`): Answers `GET <base>config.js` with an empty JS response in dev, ignoring any query string. Only the production image writes a real `config.js` (via `docker/docker-entrypoint.d/40-generate-runtime-config.sh`).
- **Third-party plugins**:
  - `vue`: treats `altcha-widget` as a custom element.
  - `vuetify`: with `autoImport: true`.
  - `tailwindcss`: via `@tailwindcss/vite`.
  - `vueDevTools`: with `launchEditor` from `LAUNCH_EDITOR` (default `webstorm`). It is omitted when `mode === 'test'`.
- **`resolve.alias`**:
  - `@` maps to `src`, and `@types` maps to `src/types`.
  - `@api/schemas`, `@api/error-codes`, `@api/routes`, `@api/upload-types` and `@api/permission-vocabulary` map into `contracts/`.
  - `@api` maps to `contracts/rest.generated/index`.
- **`build`**:
  - `sourcemap: 'hidden'` writes maps without a `sourceMappingURL` reference.
  - `rolldownOptions.treeshake.moduleSideEffects` marks `.vue` files as side-effect-free.
  - `codeSplitting` puts `@guebbit/vue-toolkit` in its own `guebbit-vue-toolkit` chunk.

## Relationships
- `vitest.config.ts` is the related test config. This file excludes `vueDevTools` when `mode === 'test'`. It also notes that Stryker's sandboxed copy breaks devtools path resolution. The code doesn't show how `vitest.config.ts` consumes this file.

## Notes
- Alias order matters. The specific `@api/*` aliases must be declared before `@api`, because Vite matches string aliases in declaration order as exact key or `key + '/'` prefix.
- `loadEnv(mode, process.cwd(), 'VITE_')` reads both `.env` files and `process.env`, so the config works on the host and in the container.
- Only `VITE_`-prefixed variables are read via `loadEnv`. `LAUNCH_EDITOR` is read directly from `process.env`.
- The build uses Rolldown options (`rolldownOptions`) rather than Rollup options.
- The e2e scripts pass `--port` (`E2E_APP_PORT`) and otherwise serve builds with `vite preview`.
