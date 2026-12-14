---
source: tests/unit/infrastructure/http/http-validate-requests.spec.ts
source_sha256: 2892f9a8587a8652a2b4b23067b9096a609b471dad3799909964369e68c0c725
context_sha256: 52f3dee6933b35962389244f544c50c682670d4de902a4c75d46279f52d913f3
generated_at: 2026-12-14T09:04:23.266462+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/infrastructure/http/http-validate-requests.spec.ts

## Purpose
Vitest spec for the request-validation layer of `orvalMutator` (gated by `VITE_VALIDATE_REQUESTS`). It runs the full mutator path against an MSW-backed stub HTTP server. It checks that a call site which skipped `toRequestBody` fails loudly, and that a properly shaped body is sent unchanged. Validation never rewrites a body.

## Key elements
- `API` — stub origin `http://api.test`, also used as `VITE_API_URL`.
- `received` — module-level variable that captures the body the stub `POST /notes` handler got. Tests use it to prove a body was sent untouched, or not sent at all.
- `loadHttp()` — calls `vi.resetModules()`, stubs `VITE_API_URL`, and dynamically imports `@/infrastructure/http`. It then registers the enabled modules' response-schema rows with `loadResponseSchemas(collectModuleResponseSchemas(enabledModules))`, as `src/main.ts` does at boot. Without those rows no body schema can be resolved. It resolves to the fresh http module.
- `postNote(data)` — sends `POST /notes` through `orvalMutator`. The route's body schema (`CreateNoteBody`) refuses `title: ''`.
- `beforeEach` — sets a fresh Pinia, clears `received`, and installs the `POST /notes` handler on the MSW `server`.

Covered behaviours (`describe('orvalMutator request validation')`):
- Off by default under Vitest, so a partial body is sent as given.
- With `VITE_VALIDATE_REQUESTS=true`, a bad body rejects with an error matching `request body for POST /notes` and naming the field (`title`), and nothing is sent.
- A conforming body is sent as given.
- `title: null` is rejected, not repaired.
- `VITE_VALIDATE_REQUESTS=false` disables validation.
- With `PROD` set and `VITE_CONTRACT_THROW` empty, it is report-only. `captureException` on the observability store is called with a message containing `request body for POST /notes`, and the request is still sent.
- With `PROD` set and `VITE_CONTRACT_THROW=true` (the e2e build), it throws as in dev and never sends.
- A `FormData` (multipart) body is skipped.
- A route absent from the schema table fails open (`/nope`).
- A bodyless `GET` is never checked.

## Relationships
- `tests/support/unit/msw-server.ts` — provides the shared MSW `server` that `beforeEach` installs the `POST /notes` handler on. Some tests replace that handler with their own.
- `tests/unit/app/development-panel.spec.ts` is a graph neighbor. Nothing in this file's content references it.

## Notes
- Modules are reset and re-imported on every `postNote`/`loadHttp` call, so the env stubs (`vi.stubEnv`) take effect per test.
- `VITE_VALIDATE_REQUESTS` is off by default in Vitest, so each validation test must enable it explicitly.
- The `PROD` tests choose between report-only and throwing through `VITE_CONTRACT_THROW`.
- One `eslint-disable` covers the `expect.stringContaining` any-typing.
