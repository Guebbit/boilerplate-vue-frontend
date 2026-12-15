---
source: tests/unit/infrastructure/http/http-validate-responses.spec.ts
source_sha256: 4a198bf5490dbd9834198a46f025f8c54893b15ce9ac39e94407095005f221d8
context_sha256: 34818d25dc6c6cca5b4c3d7fbcb1b2dfb9a7d0ef2ed52379f8fc649069108dcf
generated_at: 2026-12-14T12:19:45.037330+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/infrastructure/http/http-validate-responses.spec.ts

## Purpose
Vitest spec for the contract-validation layer of `orvalMutator` (controlled by `VITE_VALIDATE_RESPONSES`). It runs against a real MSW-backed HTTP server rather than a stubbed axios adapter, so requests go through the same interceptor chain the mutator uses in the app. The file is gated with `// requires-module: account`.

## Key elements
- `API` is the stub origin, `http://api.test`.
- `loadHttp()` does these steps:
  - Resets modules and stubs `VITE_API_URL`.
  - Imports `@/infrastructure/http`, `response-schema-map`, `@/kernel/registry` and `@/modules`.
  - Awaits `loadResponseSchemas(collectModuleResponseSchemas(enabledModules))`, then `installInterceptors`.
  - Resolves with the freshly loaded http module.
- `beforeEach` sets a fresh Pinia with `setActivePinia(createPinia())`.
- The `describe('orvalMutator contract validation')` block covers these cases:
  - Validation is off by default under Vitest (`MODE` is `test`) and on when `MODE` is stubbed to `production`.
  - The request sends `Accept: application/problem+json`, and a 404 problem+json body is rejected as the parsed problem. This also holds for a 422 on a `responseType: 'text'` request.
  - A 204 and a bodiless 202 resolve to `undefined`, and a `blob` response is not validated.
  - A conforming response resolves when the flag is `true`. With the flag `false`, a non-conformant response is not validated.
  - A missing required field or an undeclared field (strict schema, e.g. `passwordHash`) rejects with a generic envelope: `type: 'about:blank'`, `status: 0`, `errors[0].code = 'CONTRACT_MISMATCH'`.
  - The full `[contract] response for GET /account does not match the OpenAPI schema` diagnostic goes to the observability store's `captureException`, not to the caller.
  - A report-only (PROD) case strips an undeclared field and resolves instead of rejecting. The visible part of that test is cut off.

## Relationships
- `tests/support/unit/install-interceptors.ts`: `installInterceptors` is run after the schemas load, so the interceptor chain is active on the freshly imported module.
- `tests/support/unit/msw-server.ts`: the exported `server` is given per-test handlers, built with `http` and `HttpResponse` from `msw`.
- `tests/support/unit/account-view.ts`: `accountView({...})` builds a schema-conformant `/account` body for the success case.
- `tests/unit/app/development-panel.spec.ts` is listed as a graph neighbor, but nothing in the visible content references it.

## Notes
- The schema wiring in `loadHttp()` is required. `vi.resetModules()` leaves `responseSchemaMap` with only the core rows, and domain rows such as `/account` live in `src/modules/<name>/response-schemas.ts`. Without the wiring, validation silently no-ops and the tests that expect a throw fail.
- Schema rows load lazily, so every test awaits `loadHttp()` before firing a request.
- Tests turn validation on with `vi.stubEnv('VITE_VALIDATE_RESPONSES', 'true')`.
- A contract mismatch is treated as a deployment defect, so the caller only sees the generic envelope. The detail goes to observability.
- The header comment says this spec follows the same real-server approach as `session-refresh.spec.ts`.
