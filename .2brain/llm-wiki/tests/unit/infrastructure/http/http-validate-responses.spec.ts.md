---
source: tests/unit/infrastructure/http/http-validate-responses.spec.ts
source_sha256: 64485e2df39c1b580fdb2a445694a304c177dd9a29a997eea044f01debf3c736
context_sha256: e99be2b4c264b0aa9b1ed0cbfdd30fa9406eb77b6b5f78b249c84f16b593c3a7
generated_at: 2026-12-14T09:04:39.363214+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/infrastructure/http/http-validate-responses.spec.ts

## Purpose
Vitest spec for the contract-validation layer of `orvalMutator` (controlled by `VITE_VALIDATE_RESPONSES`). It runs against a real HTTP server (MSW) rather than a stubbed axios adapter, so requests go through the interceptor chain the mutator actually uses.

## Key elements
- `API`, `NOTE_ID`, `NOTE`, `aNote()`: the stub origin, a fixed note id and path, and a factory for a note that matches the contract (including the `actions` object).
- `loadHttp()`: calls `vi.resetModules()` and stubs `VITE_API_URL`. It then imports `@/infrastructure/http`, `response-schema-map`, `@/kernel/registry` and `@/modules`. It awaits `loadResponseSchemas(collectModuleResponseSchemas(enabledModules))`, then runs `installInterceptors`, and resolves with the fresh http module. This mirrors what `src/main.ts` does at boot.
- `beforeEach`: sets a fresh active Pinia.
- `describe('orvalMutator contract validation')`: the test cases below, which override handlers with `server.use(...)` and set flags with `vi.stubEnv`.
  - **Default on/off**: validation is off by default under Vitest (MODE is `test`). With `MODE` stubbed to `production` and no flag set, it is on and rejects with `CONTRACT_MISMATCH`.
  - **Problem+json**: the request sends `Accept: application/problem+json`. A 404 problem body is rejected as the parsed problem. A 422 problem is also recognised for `responseType: 'text'`.
  - **Bodiless and binary responses**: 204 and 202 resolve to `undefined`, and `responseType: 'blob'` is not validated, all with validation forced on.
  - **Flag true**: a conforming note resolves normally. A missing field, or an undeclared field such as `passwordHash` (strict schema), rejects with a generic envelope (`type: 'about:blank'`, `status: 0`, `CONTRACT_MISMATCH`).
  - **Flag false**: a non-conformant response resolves untouched.
  - **Faro reporting**: the full `[contract] response for GET … does not match the OpenAPI schema` diagnostic goes to the observability store's `captureException` (spied on via `useObservabilityStore()`), separate from what the caller sees.
  - **Report-only (PROD)**: with `PROD` true and `VITE_CONTRACT_THROW` set to `''`, an undeclared field is stripped and the call resolves instead of rejecting. The visible content ends partway through this case.

## Relationships
- `tests/support/unit/install-interceptors.ts`: `installInterceptors` is chained after schema loading in `loadHttp()`.
- `tests/support/unit/msw-server.ts`: supplies the shared MSW `server`, whose handlers each test overrides.
- `tests/unit/app/development-panel.spec.ts`: no direct interaction is visible in this file's content.

## Notes
- Schema registration in `loadHttp()` is required. After `vi.resetModules()` the `responseSchemaMap` holds only the core rows, and domain rows such as `/notes/{id}` come from module `response-schemas.ts` files. Without registration, validation silently no-ops and the tests that assert a throw fail.
- The schema rows load lazily, so `loadHttp()` must be awaited before any request is fired.
- Tests are written as promise chains that return `expect(...).resolves/rejects`, not as `async` functions.
- Contract mismatches are deliberately hidden from call sites behind a generic envelope. Only the observability store receives the raw diagnostic.
