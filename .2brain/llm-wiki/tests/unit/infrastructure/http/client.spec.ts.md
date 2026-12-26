---
source: tests/unit/infrastructure/http/client.spec.ts
source_sha256: 1ccf8051c4d80885ac3b8c6fc961b3e003d00c0b799496fda66a6c423d488b10
context_sha256: 6be23e3bfaa666b6f70ec9bb48c88b61ac392eecdf5754e49fcc87bba25ed34b
generated_at: 2026-12-24T23:53:29.012202+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/infrastructure/http/client.spec.ts

## Purpose
Unit tests for the shared axios instance exported from `src/infrastructure/http/client.ts`. The module reads its base URL and timeout at import time, and each has a fallback. The tests cover each of those paths separately, so a missing config value can't go unnoticed.

## Key elements
- `loadClient(environment)`: a helper that calls `vi.resetModules()`, stubs each given variable with `vi.stubEnv` (`undefined` unsets it), and then dynamically imports the client module through the `@/infrastructure/http/client.ts` alias. Because the import is fresh, the module-scope env reads run again.
- `afterEach`: removes `globalThis.__APP_CONFIG` so runtime config doesn't leak between tests.
- `describe('axios instance defaults')` has four cases:
  - **Environment values**: `VITE_API_URL` and `VITE_AXIOS_TIMEOUT` (`'2500'`) become `baseURL` and a numeric `timeout` of 2500.
  - **Fallbacks**: with both variables unset, `baseURL` is `''` and `timeout` is `10_000`. The empty string is deliberate. An `undefined` baseURL would behave the same in axios, but only by accident.
  - **Credentials**: `withCredentials` is `true`, so the httpOnly refresh cookie is sent with every call.
  - **Runtime override**: values in `globalThis.__APP_CONFIG` (`API_URL`, `AXIOS_TIMEOUT`) take precedence over the build-time `VITE_*` values.

## Relationships
The listed graph neighbors, `scripts/lighthouse/evaluate.ts` and `tests/cross-cutting/module-map.spec.ts`, aren't imported or referenced in this file. The only module it imports besides `vitest` is the client under test, whose `instance` export is checked.

## Notes
- Every test must go through `loadClient`. A static import would evaluate the env reads once and make the cases meaningless.
- Timeouts are passed as strings and asserted as numbers, so the client is expected to convert them.
- The runtime config is read from the `__APP_CONFIG` global, which the tests set directly.
