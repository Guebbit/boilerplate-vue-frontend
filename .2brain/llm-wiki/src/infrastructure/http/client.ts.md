---
source: src/infrastructure/http/client.ts
source_sha256: c037a88c7be33cca7783f168f10cc471e9c2d9d060dbb97277dd54a9c8e3ab78
context_sha256: 401440a07012a004de6a9e207f41f17136f549c56b1e133de4591ad8d2dc6d2d
generated_at: 2026-12-29T05:06:54.705820+00:00
model: claude-code:claude-sonnet-5-5
---

# src/infrastructure/http/client.ts

## Purpose
Defines the single shared axios instance that all generated API clients go through. It is the leaf of the http tier. It is configured but has no interceptors and imports nothing from this app besides runtime config, so importing it can't re-enter `index.ts` mid-evaluation.

## Key elements
- `instance`: the exported `axiosClient.create(...)` instance. Its configuration is:
  - **Headers:** `Accept: application/json, application/problem+json` (successes are JSON, refusals are RFC 9457 problem documents) and `Content-Type: application/json; charset=utf-8`.
  - **`withCredentials: true`:** carries an httpOnly session cookie where the sign-in uses one.
  - **`paramsSerializer: { indexes: null }`:** repeats array params as `?id=a&id=b` with no brackets. This matches the OpenAPI contract (`style: form, explode: true`) and what the backend reads.
  - **`timeout`:** parsed from `runtimeValue('AXIOS_TIMEOUT')`, then `import.meta.env.VITE_AXIOS_TIMEOUT`, then the default `'10000'`.
- `instance.defaults.baseURL`: set from `readApiUrl()`. It prefixes every relative call, and absolute URLs ignore it.

## Relationships
- Imports `readApiUrl` and `runtimeValue` from `@/infrastructure/runtime-config` for the base URL and timeout.
- `index.ts` wires the interceptors onto this instance, per the module doc.
- `install.ts` and `step-up.ts` are neighbors in the dependency graph. The file's content shows no direct interaction with either.

## Notes
- The default axios array serialization (`?id[]=a&id[]=b`) is refused by the backend as an unknown field `id[]`. That is why `indexes: null` is set.
- The base URL can be overridden at runtime through `window.__APP_CONFIG.API_URL`.
  - The e2e shard runner sets it before boot, because each shard has its own demo backend and one built bundle can't bake in four URLs.
  - Outside e2e, a running container's `config.js` takes precedence the same way.
- Keep this file free of app imports so it stays a leaf.
