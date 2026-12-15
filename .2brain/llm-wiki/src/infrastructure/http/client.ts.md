---
source: src/infrastructure/http/client.ts
source_sha256: 13dd4b68a472b6b97a2b4344321f92fad76edac89d806e004eb890e1eba70de9
context_sha256: 401440a07012a004de6a9e207f41f17136f549c56b1e133de4591ad8d2dc6d2d
generated_at: 2026-12-14T09:56:13.536040+00:00
model: claude-code:claude-sonnet-5-5
---

# src/infrastructure/http/client.ts

## Purpose
Defines and exports the single shared axios instance used by every generated API client. It is a configured but inert leaf of the http tier: no interceptors and no imports from this app, so importing it can never re-enter `index.ts` during module evaluation.

## Key elements
- **`instance`**: the `axiosClient.create(...)` instance. Its configuration:
  - `Accept: application/json, application/problem+json` and `Content-Type: application/json; charset=utf-8`. Successes are JSON and refusals are RFC 9457 problem documents, and axios parses both.
  - `withCredentials: true`, which carries the httpOnly refresh cookie so the refresh flow works without the token being readable from JS.
  - `paramsSerializer: { indexes: null }`, which serializes array params as `?id=a&id=b`. This matches the OpenAPI contract (`style: form, explode: true`). axios' default `id[]=a` is rejected by the backend as an unknown field.
  - `timeout`: parsed from `runtimeValue('AXIOS_TIMEOUT')`, then `import.meta.env.VITE_AXIOS_TIMEOUT`, then `'10000'` (ms).
- **`instance.defaults.baseURL`**: set from `readApiUrl()` after creation. It prefixes relative calls, and absolute URLs ignore it.

## Relationships
- Imports only `axios` and `@/infrastructure/runtime-config` (`readApiUrl`, `runtimeValue`).
- `index.ts` wires the interceptors onto this instance, per the module doc.
- `install.ts` and `step-up.ts` are graph neighbors, but this file does not reference them. Nothing in the file shows how they use the instance.

## Notes
- Keep this file free of app imports. That constraint is what makes it safe to import without re-entering `index.ts`.
- `baseURL` is resolved at module load. For e2e, the shard runner sets `window.__APP_CONFIG.API_URL` before the app boots (see the `visit` overwrite in `tests/support/e2e/commands.ts`). Each shard has its own demo backend, and one built bundle can't bake in several URLs. Outside e2e, a running container's `config.js` takes precedence in the same way.
- The timeout env values are strings, and `Number.parseInt` is applied to whichever one is chosen.
