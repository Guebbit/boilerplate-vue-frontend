---
source: tests/unit/infrastructure/http/client.spec.ts
generated_at: 2026-12-14T12:17:54.618697+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/infrastructure/http/client.spec.ts

## Purpose
Unit tests for the shared axios instance exported from `src/infrastructure/http/client.ts`. The module reads its defaults (base URL, timeout) from the environment at import time, and each has a fallback. A missing value could therefore fail silently, either by sending relative calls to the dev server or by letting a hung request wait forever. The tests check each branch separately.

## Key elements
- `loadClient(environment)`: a helper that calls `vi.resetModules()`, stubs each given variable with `vi.stubEnv` (`undefined` unsets it), then dynamically imports the client module (`src/infrastructure/http/client.ts`, via the `@/` alias). This makes the module-scope env reads run again on every call.
- `afterEach` hook: deletes `globalThis.__APP_CONFIG` so runtime config doesn't leak between tests.
- Tests in `describe('axios instance defaults')`:
  - **Environment values**: `VITE_API_URL` and `VITE_AXIOS_TIMEOUT` (`'2500'`) become `baseURL` and a numeric `timeout` of `2500`.
  - **Fallbacks**: with both variables unset, `baseURL` is `''` (empty string, not `undefined`) and `timeout` is `10_000`.
  - **Credentials**: `withCredentials` is `true`, so the httpOnly refresh cookie is sent with every call.
  - **Runtime override**: `globalThis.__APP_CONFIG` with `API_URL` and `AXIOS_TIMEOUT` (`'5000'`) wins over the build-time `VITE_*` values. The result is `http://runtime.test` and a timeout of `5000`.

## Relationships
The neighbor files (`scripts/lighthouse/evaluate.ts`, `tests/cross-cutting/module-map.spec.ts`) don't appear in this file's content, so no direct interaction is visible. The only codebase import is the module under test, `src/infrastructure/http/client.ts`, which exports `instance`.

## Notes
- The tests rely on a fresh dynamic import each time. A static import of the client would defeat them, because the env is read once at module load.
- The empty-string `baseURL` is deliberate. An `undefined` baseURL would behave the same in axios, but only by accident.
- Runtime config is read from the global `__APP_CONFIG` object, which uses unprefixed keys (`API_URL`, `AXIOS_TIMEOUT`). Its values are strings, as the `'5000'` in the test shows.
- `vi.stubEnv` is never unstubbed in this file. Every `loadClient` call stubs the variables it needs, so each test sets its own env.
