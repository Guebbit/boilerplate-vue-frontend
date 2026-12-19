---
source: tests/unit/infrastructure/http/client.spec.ts
generated_at: 2026-12-19T06:36:53.757658+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/infrastructure/http/client.spec.ts

## Purpose
Unit tests for the shared axios instance exported from `src/infrastructure/http/client.ts`. The client reads its defaults from the environment at import time, and each of those reads has a fallback. A missing or misread value would fail silently: relative calls would hit the dev server, or a hung request would never time out. The tests load the module once per scenario to cover each branch.

## Key elements
- `loadClient(environment)`: a helper that calls `vi.resetModules()`, stubs each given env var with `vi.stubEnv` (`undefined` unsets it), then dynamically imports `src/infrastructure/http/client.ts` (through the `@/` alias). This makes the module-scope env reads run again.
- `afterEach` hook: deletes `globalThis.__APP_CONFIG` so runtime config doesn't leak between tests.
- Test cases in the `axios instance defaults` suite:
  - **Environment values:** `VITE_API_URL` and `VITE_AXIOS_TIMEOUT` set to `http://api.test` and `'2500'` give `baseURL` `http://api.test` and `timeout` `2500` (a number).
  - **Fallbacks:** with both unset, `baseURL` is `''` and `timeout` is `10_000`. The empty string is deliberate, because an undefined `baseURL` only happens to behave the same way in axios.
  - **Credentials:** `withCredentials` is `true`, so the httpOnly refresh cookie is sent with every call.
  - **Runtime config precedence:** `globalThis.__APP_CONFIG` with `API_URL` and `AXIOS_TIMEOUT` (`'5000'`) overrides the build-time `VITE_*` values. The result is `baseURL` `http://runtime.test` and `timeout` `5000`.

## Relationships
The graph lists `scripts/lighthouse/evaluate.ts` and `tests/cross-cutting/module-map.spec.ts` as neighbors. This file doesn't import either of them, and its content shows no direct interaction with them. Its only dependency is the module under test, `src/infrastructure/http/client.ts`, which it uses through the `instance` export.

## Notes
- Tests must go through `loadClient`. A static import would evaluate the env reads only once.
- `vi.stubEnv` is used to set and unset env vars. Nothing in the file restores them after each test, so any restoring would have to come from Vitest configuration.
- The runtime config global is `__APP_CONFIG`. Its keys, `API_URL` and `AXIOS_TIMEOUT`, drop the `VITE_` prefix.
