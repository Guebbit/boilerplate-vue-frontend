---
source: tests/unit/infrastructure/http/http-validate-requests.spec.ts
source_sha256: 7e96dd96f3a344dd28f161c212cc8e39f8ca58336aec80742e9ab4c38bde5a9b
context_sha256: 52f3dee6933b35962389244f544c50c682670d4de902a4c75d46279f52d913f3
generated_at: 2026-12-14T12:19:29.719030+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/infrastructure/http/http-validate-requests.spec.ts

## Purpose
Unit spec for the request-validation layer of `orvalMutator` (toggled by `VITE_VALIDATE_REQUESTS`). It runs the whole mutator path against a real HTTP server stubbed with MSW. The spec checks that a call site that skipped `toRequestBody` fails loudly, and that a correctly shaped body is sent unchanged. Validation only checks bodies and never rewrites them. It is the request-side counterpart of the response validation tests. The file is gated with `// requires-module: account`.

## Key elements
- `API` — stub origin `http://api.test`.
- `received` — module-level variable set by the stub `PATCH /account` handler. Tests use it to prove what actually went over the wire, or that nothing was sent.
- `loadHttp()` — calls `vi.resetModules()` and stubs `VITE_API_URL`. It then imports a fresh `@/infrastructure/http`, loads the response-schema map via `loadResponseSchemas(collectModuleResponseSchemas(enabledModules))` as `src/main.ts` does at boot, and returns the http module. Without the registered rows there is no body schema to resolve.
- `patchAccount(data)` — loads http and calls `orvalMutator({ url: '/account', method: 'PATCH', data })`. The `UpdateAccountBody` schema refuses `phone: ''`.
- `beforeEach` — sets a fresh Pinia, clears `received`, and registers the MSW `PATCH /account` handler that records the JSON body.
- `describe('orvalMutator request validation')` covers these cases:
  - Validation is off by default under Vitest, so `phone: ''` is sent.
  - With `VITE_VALIDATE_REQUESTS=true`, a bad body rejects with a message matching `request body for PATCH /account` and naming the field, and nothing is sent.
  - A conforming body (`phone: null`) goes out as given.
  - `username: null` is rejected, not repaired.
  - `VITE_VALIDATE_REQUESTS=false` disables validation.
  - Report-only mode (`PROD` true, `VITE_CONTRACT_THROW` empty): the call still sends, and `captureException` on the observability store is called with a matching message.
  - `PROD` plus `VITE_CONTRACT_THROW=true` (the e2e build) throws and never sends.
  - A `FormData` (multipart) body is skipped.
  - A route missing from the schema table (`POST /nope`) fails open.
  - A bodyless `GET /account` is never checked.

## Relationships
- `tests/support/unit/msw-server.ts` — supplies the shared MSW `server`. This spec registers per-test handlers on it for `/account` and `/nope`.
- `tests/unit/app/development-panel.spec.ts` — no interaction is visible in this file.

## Notes
- Env flags are set with `vi.stubEnv` and modules are reset on every `loadHttp()` call. Each test therefore gets a freshly evaluated http module that picks up the current flags.
- The test that expects `captureException` has an `eslint-disable` comment for Vitest's `any`-typed `expect.stringContaining`.
