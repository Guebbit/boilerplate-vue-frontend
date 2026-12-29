---
source: src/infrastructure/http/client.ts
source_sha256: c037a88c7be33cca7783f168f10cc471e9c2d9d060dbb97277dd54a9c8e3ab78
context_sha256: 401440a07012a004de6a9e207f41f17136f549c56b1e133de4591ad8d2dc6d2d
generated_at: 2026-12-29T05:51:21.615306+00:00
model: claude-code:claude-sonnet-5-5
---

# src/infrastructure/http/client.ts

## Purpose
Defines the single shared axios instance that all generated API clients go through. It is the leaf of the http tier: configured, but with no interceptors and no imports from this app. This means importing it can never re-enter `index.ts` mid-evaluation.

## Key elements
- **`instance`** (exported): an `axiosClient.create(...)` instance with these settings:
  - `Accept: application/json, application/problem+json` and `Content-Type: application/json; charset=utf-8`. Success responses are JSON and refusals are RFC 9457 problem documents.
  - `withCredentials: true`, so an httpOnly session cookie is sent where the sign-in uses one. JS cannot read that cookie.
  - `paramsSerializer: { indexes: null }`, so array params are serialized as repeated keys (`?id=a&id=b`) instead of axios' default `id[]=a`.
  - `timeout`, parsed from `runtimeValue('AXIOS_TIMEOUT')`, then `import.meta.env.VITE_AXIOS_TIMEOUT`, then `'10000'` (ms).
- **`instance.defaults.baseURL`**: set from `readApiUrl()`. It prefixes relative calls, and absolute URLs ignore it.

## Relationships
- Imports `readApiUrl` and `runtimeValue` from `@/infrastructure/runtime-config`. This is its only app-level dependency.
- Per the module doc, `index.ts` wires the interceptors onto this instance.
- `install.ts` and `step-up.ts` are graph neighbors in the same http tier. Nothing in this file shows how they use the instance.

## Notes
- The array serialization is required because the backend rejects the bracketed form as an unknown field `id[]`. It matches the contract (OpenAPI `style: form, explode: true`).
- `baseURL` is resolved once, when the module is evaluated. The e2e shard runner sets `window.__APP_CONFIG.API_URL` before the app boots, so each shard can point at its own demo backend. Outside e2e, a container's `config.js` takes precedence in the same way. A single built bundle therefore needs no baked-in URL.
- Keep this file free of app imports and interceptor logic. Put those in `index.ts`.
