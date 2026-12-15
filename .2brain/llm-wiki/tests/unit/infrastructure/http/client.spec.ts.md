---
source: tests/unit/infrastructure/http/client.spec.ts
generated_at: 2026-12-15T05:31:36.673214+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/infrastructure/http/client.spec.ts

## Purpose
Unit tests for the shared axios instance configured in `src/infrastructure/http/client.ts`. The client reads its base URL and timeout from the environment at import time, and each has a fallback. The tests check every branch separately, so a missing `VITE_API_URL` or timeout can't fail silently.

## Key elements
- `loadClient(environment)`: a helper that calls `vi.resetModules()` and stubs each given variable with `vi.stubEnv`. A value of `undefined` unsets that variable. It then dynamically imports `src/infrastructure/http/client.ts` (via the `@` alias), so the module-scope env reads run again on every call.
- `afterEach`: removes `globalThis.__APP_CONFIG` so runtime config doesn't leak between tests.
- Test cases, all in the `axios instance defaults` suite:
  - **Environment values:** `VITE_API_URL` and `VITE_AXIOS_TIMEOUT` set to `http://api.test` and `'2500'` give `baseURL` `'http://api.test'` and `timeout` `2500` (a number).
  - **Fallbacks:** with both variables unset, `baseURL` is `''` and `timeout` is `10_000`. The empty string is deliberate. An undefined `baseURL` would give the same result only by accident.
  - **Credentials:** `withCredentials` is `true`, so the httpOnly refresh cookie is sent with every call.
  - **Runtime override:** `globalThis.__APP_CONFIG` with `API_URL` and `AXIOS_TIMEOUT` takes precedence over the build-time `VITE_*` values. The expected results are `http://runtime.test` and `5000`.

## Relationships
The listed graph neighbors, `scripts/lighthouse/evaluate.ts` and `tests/cross-cutting/module-map.spec.ts`, are not referenced in this file. The only real dependency is the module under test, `src/infrastructure/http/client.ts`, and its exported `instance`.

## Notes
- The module must be re-imported through `loadClient` for each case. A static import would freeze the env reads at first load.
- `__APP_CONFIG` is set directly on `globalThis`. Only the `afterEach` hook cleans it up, so tests that set it need no extra teardown.
