---
source: src/infrastructure/http/client.ts
source_sha256: 13dd4b68a472b6b97a2b4344321f92fad76edac89d806e004eb890e1eba70de9
context_sha256: 401440a07012a004de6a9e207f41f17136f549c56b1e133de4591ad8d2dc6d2d
generated_at: 2026-12-14T08:08:14.622854+00:00
model: claude-code:claude-sonnet-5-5
---

# src/infrastructure/http/client.ts

## Purpose
Defines and exports the single shared axios instance used by every generated API client. It is a configured but inert leaf of the http tier: it has no interceptors and imports nothing from this app, so importing it can never re-enter `index.ts` during module evaluation. Interceptors are attached elsewhere.

## Key elements
- **`instance`**: the shared `axiosClient.create(...)` instance, configured with:
  - `Accept: 'application/json, application/problem+json'` (success is JSON, refusals are RFC 9457 problem documents) and `Content-Type: 'application/json; charset=utf-8'`.
  - `withCredentials: true`, which carries the httpOnly refresh cookie so the refresh flow works without the token being readable from JS.
  - `paramsSerializer: { indexes: null }`, so array params serialize as `?id=a&id=b` instead of axios' default `?id[]=a&id[]=b`. This matches the OpenAPI contract (`style: form, explode: true`), and the backend rejects `id[]` as an unknown field.
  - `timeout`: parsed from `runtimeValue('AXIOS_TIMEOUT')`, falling back to `import.meta.env.VITE_AXIOS_TIMEOUT`, then `'10000'` ms.
- **`instance.defaults.baseURL`**: set to `readApiUrl()` right after creation. It prefixes every relative call, and absolute URLs ignore it.

## Relationships
- Imports `readApiUrl` and `runtimeValue` from `@/infrastructure/runtime-config`, the only app dependency.
- Per the module doc, `index.ts` wires the interceptors onto this instance.
- `install.ts` and `step-up.ts` are graph neighbors in the same http tier. The file itself shows no direct interaction with them.

## Notes
- Keep this file free of app imports, since that is what keeps it a safe leaf.
- `baseURL` comes from runtime config rather than being baked into the bundle. The e2e shard runner sets `window.__APP_CONFIG.API_URL` before boot because each shard has its own demo backend and one build cannot hold four URLs. Outside e2e, a running container's `config.js` overrides it the same way.
- The timeout is read once at module load.
