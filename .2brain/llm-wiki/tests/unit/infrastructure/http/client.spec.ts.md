---
source: tests/unit/infrastructure/http/client.spec.ts
source_sha256: 1ccf8051c4d80885ac3b8c6fc961b3e003d00c0b799496fda66a6c423d488b10
context_sha256: 6be23e3bfaa666b6f70ec9bb48c88b61ac392eecdf5754e49fcc87bba25ed34b
generated_at: 2026-12-24T04:23:25.406382+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/infrastructure/http/client.spec.ts

## Purpose
Unit tests for the shared axios instance in `src/infrastructure/http/client.ts`. The client reads its base URL and timeout from the environment at import time, and each has a fallback. A silently missing value would send relative calls to the dev server or leave requests hanging with no timeout. The tests load the module fresh for each scenario so each configuration path is checked on its own.

## Key elements
- `loadClient(environment)`: calls `vi.resetModules()`, stubs each given env var with `vi.stubEnv` (an `undefined` value unsets it), then dynamically imports the client module (`src/infrastructure/http/client.ts`, via the `@/` alias). This makes the module-scope env reads run again.
- `afterEach` hook: deletes `globalThis.__APP_CONFIG` so runtime config doesn't leak between tests.
- Test cases on `instance.defaults`:
  - `VITE_API_URL` and `VITE_AXIOS_TIMEOUT` set to `http://api.test` and `'2500'` give `baseURL` `'http://api.test'` and `timeout` `2500`, which is a number.
  - With both variables unset, `baseURL` is `''` and `timeout` is `10_000`. The empty string is deliberate: an `undefined` baseURL would give the same result only by accident.
  - `withCredentials` is `true`, so the httpOnly refresh cookie is sent with every call.
  - A `globalThis.__APP_CONFIG` with `API_URL` and `AXIOS_TIMEOUT` overrides the build-time `VITE_*` values. The test expects `http://runtime.test` and `5000`.

## Relationships
- Tests the client module's exported `instance`.
- The listed neighbors, `scripts/lighthouse/evaluate.ts` and `tests/cross-cutting/module-map.spec.ts`, are related only through the dependency graph. This file has no visible code interaction with either.

## Notes
- Fresh module loads are essential. Without `vi.resetModules()`, the first import would be cached and later env changes would have no effect.
- Runtime config (`__APP_CONFIG`) takes precedence over the `VITE_*` build-time variables.
- `AXIOS_TIMEOUT` and `VITE_AXIOS_TIMEOUT` are given as strings and are expected to be parsed to numbers.
