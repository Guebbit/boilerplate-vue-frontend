---
source: src/infrastructure/runtime-config.ts
source_sha256: c7994e5ce22f4728c3c236c4135b5bae836e69750160b0e4bcfb896c0b5617dd
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-14T08:12:26.460401+00:00
model: claude-code:claude-sonnet-5-5
---

# src/infrastructure/runtime-config.ts

## Purpose
The single reader for deployment values a container can override after the image is built. A generated `config.js` (produced by `docker/docker-entrypoint.d/` at container start, served per `docker/nginx.conf`) sets `window.__APP_CONFIG` before the app bundle loads. In dev, unit tests and `vite preview` there is no `config.js`, so each read falls back to its own `import.meta.env.VITE_*` default.

## Key elements
- `RuntimeConfig` (interface): whitelist of overridable keys, all optional strings. It covers API (`API_URL`, `API_SSE`), app identity and locale (`APP_NAME`, `APP_LOGO`, `LOCALE_APP`, `APP_DEFAULT_LOCALE`, `APP_FALLBACK_LOCALE`), logging (`APP_LOG_LEVEL`, `APP_LOG_SCOPES`), `APP_EMPTY_VALUE`, `AXIOS_TIMEOUT`, `MAX_UPLOAD_BYTES`, Faro (`FARO_*`), Umami (`UMAMI_*`) and `TOURS_ENABLED`. Nothing in it is a secret.
- `runtimeValue(name)`: reads `globalThis.__APP_CONFIG[name]`, trims it, and returns `undefined` when unset or blank, never `''`.
- `readApiUrl()`: returns the trimmed runtime `API_URL`, else the trimmed `VITE_API_URL`, else `''`. `''` means the API is served from the page's own origin. The comment says the HTTP client and trace propagation share this reading.
- `readToursEnabled()`: returns `false` only when the runtime or build-time `TOURS_ENABLED` is `'false'`. Tours are otherwise on. It gates the first-login tour and the "Show me around" entry, and e2e runs inject `false`.

## Relationships
No graph neighbors: the file has no imports and no tracked dependents. Per its comments, `readApiUrl` is shared by the HTTP client and trace propagation.

## Notes
- Callers chain `runtimeValue(...) || import.meta.env.VITE_X`. `runtimeValue` returns `undefined` rather than `''` so a blank runtime value cannot mask the fallback.
- The fallback uses `||`, not `??`, because a blank `VITE_*` line in `.env` is `''` and must count as unset.
- There is no central config object. Each value is read where it is needed, through the same path in every environment.
- `RuntimeConfig` lists keys but not their defaults. Each call site owns its own `VITE_*` fallback.
