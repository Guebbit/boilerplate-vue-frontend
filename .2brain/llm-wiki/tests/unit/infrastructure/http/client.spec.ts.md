---
source: tests/unit/infrastructure/http/client.spec.ts
generated_at: 2026-12-14T09:02:53.322643+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/infrastructure/http/client.spec.ts

## Purpose
Unit tests for the shared axios instance exported from `src/infrastructure/http/client.ts`. The client reads its base URL and timeout from configuration at import time, and each has a fallback. A missing value could otherwise silently send relative calls to the dev server or let a request hang forever, so each branch is tested separately.

## Key elements
- `loadClient(environment)`: helper that calls `vi.resetModules()`, stubs each given env var with `vi.stubEnv` (`undefined` unsets it), then dynamically imports the client module (`src/infrastructure/http/client.ts`, via the `@/` alias). The re-import makes the module-scope env reads run again.
- `afterEach` hook: deletes `globalThis.__APP_CONFIG` so runtime config does not leak between tests.
- Tests in `describe('axios instance defaults')`:
  - **Env values:** `VITE_API_URL` and `VITE_AXIOS_TIMEOUT` (`'2500'`) become `baseURL` `'http://api.test'` and `timeout` `2500` (a number).
  - **Fallbacks:** with both unset, `baseURL` is `''` and `timeout` is `10_000`.
  - **Credentials:** `withCredentials` is `true`, so the httpOnly refresh cookie is sent with every call.
  - **Runtime config precedence:** `globalThis.__APP_CONFIG` (`API_URL`, `AXIOS_TIMEOUT: '5000'`) overrides the build-time `VITE_*` values, giving `baseURL` `'http://runtime.test'` and `timeout` `5000`.

## Relationships
The graph neighbors, `scripts/lighthouse/evaluate.ts` and `tests/cross-cutting/module-map.spec.ts`, are not imported or referenced in this file. The only dependency is the `instance` export of `src/infrastructure/http/client.ts`, loaded dynamically.

## Notes
- The fallback `baseURL` is asserted as `''` rather than `undefined`. Axios treats an undefined `baseURL` as "no prefix", which gives the same result only by accident, so the empty string pins the decision.
- Tests must go through `loadClient`. A static import would evaluate the env reads once and hide the other branches.
- The runtime-config test sets `__APP_CONFIG` before calling `loadClient`. The `afterEach` hook cleans it up, but it does not call `vi.unstubAllEnvs`, so stubbed env values persist unless the Vitest config resets them (not visible here).
