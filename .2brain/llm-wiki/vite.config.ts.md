---
source: vite.config.ts
source_sha256: 1259415ba63ca7b175a16329ee9e2448002c794707f6cb6d1721d5c771147916
context_sha256: 927f3f003f8845989a52d4fe44c7ba3f9566b278d1bdece494e8343ee10be4fd
generated_at: 2026-12-14T09:33:12.863414+00:00
model: claude-code:claude-sonnet-5-5
---

# vite.config.ts

## Purpose
Vite configuration for the Vue 3 front-end app. It exports a mode-aware config (`defineConfig(({ mode }) => ...)`) that sets the base URL, dev server behavior, plugins, path aliases to generated API contracts, and production build chunking.

## Key elements
- **`packageVersion`**: reads `version` from `package.json` with `readFileSync` (not a JSON import) and exposes it as the global `__APP_VERSION__` through `define`.
- **`base`**: taken from `VITE_APP_BASE_URL` via `loadEnv`, falling back to `/`.
- **`server`**:
  - Port comes from `VITE_APP_PORT` (default `8080`), with `strictPort: true` so it never hops to another port.
  - `warmup.clientFiles` pre-transforms `src/main.ts`, the layouts, the views and the module views.
- **Inline plugin `brand-index-html`**: replaces `%APP_NAME%` in `index.html` with `VITE_APP_NAME` (default `Guebbit`). The value is HTML-escaped for `&`, `<` and `"`.
- **Inline plugin `dev-empty-runtime-config`** (`apply: 'serve'`): answers `GET <base>config.js` with an empty JS response on the dev server. The query string is ignored when matching.
- **Third-party plugins**:
  - `vue()` treats `altcha-widget` as a custom element.
  - `vuetify({ autoImport: true })`.
  - `tailwindcss()`.
  - `vueDevTools` with `launchEditor` from `LAUNCH_EDITOR` (default `webstorm`). It is omitted when `mode === 'test'`.
- **`resolve.alias`**:
  - `@` maps to `src` and `@types` to `src/types`.
  - `@api/schemas`, `@api/error-codes`, `@api/routes`, `@api/upload-types` and `@api/permission-vocabulary` map into `contracts/`.
  - Bare `@api` maps to `contracts/rest.generated/index`.
- **`build`**:
  - `sourcemap: 'hidden'`.
  - Rolldown `treeshake.moduleSideEffects` marks `.vue` files as side-effect-free.
  - A `codeSplitting` group puts `@guebbit/vue-toolkit` in its own chunk, `guebbit-vue-toolkit`.

## Relationships
- **`vitest.config.ts`**: the `mode === 'test'` branch that skips `vueDevTools` exists because of test runs, including Stryker's sandboxed copy. The page does not say how `vitest.config.ts` consumes this file.

## Notes
- Alias order matters. The specific `@api/...` entries must be declared before `@api`, because Vite matches string aliases by exact key or key-plus-`/` prefix in declaration order.
- A `--port` on the command line overrides the configured port. The e2e scripts use this with `E2E_APP_PORT`.
- `loadEnv` reads both `.env` and `process.env`, so the same config works on the host and in the container, where compose injects `VITE_APP_PORT`.
- The dev-only `config.js` plugin exists because `index.html` loads that file on every page, but only the production image writes a real one (via a docker entrypoint script).
- Warmup is used only by the human-driven dev loop (`npm run dev`, `test:e2e:dev`). The headless e2e scripts build once and serve with `vite preview`.
- Source maps are `hidden`: they are emitted but not referenced from the chunks, so browsers never receive them.
