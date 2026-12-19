---
source: tests/unit/infrastructure/http/client.spec.ts
generated_at: 2026-12-19T04:39:56.041728+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/infrastructure/http/client.spec.ts

## Purpose
Unit tests for the shared axios instance exported from `src/infrastructure/http/client.ts`. The client reads its base URL and timeout from configuration at import time and has fallbacks for both. A missing value would fail silently: relative calls would hit the dev server, or a hung request would never time out. Each branch is therefore tested by importing the module fresh.

## Key elements
- `loadClient(environment)`: calls `vi.resetModules()`, stubs each given variable with `vi.stubEnv` (`undefined` unsets it), then dynamically imports the client module through the `@/infrastructure/http/client.ts` alias. The import re-runs the module-scope env reads.
- `afterEach` hook: deletes `globalThis.__APP_CONFIG` so runtime config doesn't leak between tests.
- Test cases in the `axios instance defaults` suite:
  - `VITE_API_URL` and `VITE_AXIOS_TIMEOUT` set to `http://api.test` and `'2500'` give `baseURL` `'http://api.test'` and `timeout` `2500` (a number).
  - With both unset, `baseURL` is `''` and `timeout` is `10_000`.
  - `withCredentials` is `true`, so the httpOnly refresh cookie is sent with every call.
  - A runtime `globalThis.__APP_CONFIG` (`API_URL`, `AXIOS_TIMEOUT`) takes precedence over the build-time `VITE_*` values.

## Relationships
The module under test is the client module, whose `instance` export is inspected. Neither listed neighbor (`scripts/lighthouse/evaluate.ts`, `tests/cross-cutting/module-map.spec.ts`) is referenced in this file's content, so no direct interaction is visible here.

## Notes
- The fallback `baseURL` is asserted as an empty string, not `undefined`. A comment explains that axios treats `undefined` as "no prefix", which gives the same result only by accident, so the test pins the decision.
- `vi.stubEnv` is not undone in `afterEach`. Only `__APP_CONFIG` is cleaned up here, so any env restoration depends on the Vitest config, which isn't visible in this file.
- Runtime-config values are given as strings (`'5000'`) and the test expects a numeric timeout (`5000`).
