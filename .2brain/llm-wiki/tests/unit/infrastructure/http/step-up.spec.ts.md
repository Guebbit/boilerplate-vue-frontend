---
source: tests/unit/infrastructure/http/step-up.spec.ts
generated_at: 2026-12-14T09:06:16.115139+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/infrastructure/http/step-up.spec.ts

## Purpose
Unit spec for the `REAUTH_REQUIRED` step-up flow in the HTTP layer. It runs requests through the real interceptor chain against a stubbed API served by MSW. This catches the failure mode where a broken park-and-retry hangs a request or lets an old-password request through un-stepped-up, instead of throwing. The reauth dialog is not mounted. Tests drive its outcome directly through `useReauthPromptStore()`.

## Key elements
- `API` / `handlers` — the stub origin (`http://api.test`) and three MSW routes, registered with `server.use(...)` before each test:
  - `POST /checkout` answers `REAUTH_REQUIRED` 401 or success. It can be held on a promise (`scenario.hold`) and can fail on replay with `scenario.replayStatus`.
  - `GET /orders` always returns a plain `UNAUTHORIZED` 401.
  - `GET /export` returns a `REAUTH_REQUIRED` problem as JSON bytes, or CSV on success, to exercise Blob response bodies.
- `requestLog` / `scenario` / `demandedMethods` — module-level state reset in `beforeEach`. They record each request's route and `authorization` header, control how the stub answers, and set `details.methods` on the 401.
- `reauthProblem()` / `reauthRequired()` — build the `REAUTH_REQUIRED` problem body (`details.maxAge: 300`, optional `methods`) via `aProblem`.
- `loadHttp()` — calls `vi.resetModules()`, stubs `VITE_API_URL`, imports `@/infrastructure/http`, and runs `installInterceptors()`. Each test gets a fresh module copy.
- `registerAdminKeyCredential()` — registers the admin-key session credential and signs in with `'a-key'`, for the held-session case. The credential is stored in `heldCredential`.
- `routes()`, `timesRequested()`, `waitForPrompt()` — helpers for asserting request order and count, and for waiting (`vi.waitFor`) until `useReauthPromptStore().isOpen` is true.
- Test cases visible here:
  - Park, open the prompt, and replay after `resolveStepUp()`.
  - Blob-bodied 401 is read and the download replayed.
  - The prompt carries the `requiredMethods` from the 401 (`['otp']`), or `[]` when none are named or no prompt is open.
  - Two simultaneous 401s share one prompt, giving four requests total.
  - `rejectStepUp` rejects the parked request with `REAUTH_REQUIRED` and never replays it.
  - A replay that fails with 422 or 503 rejects with its own `REPLAY_FAILED` error, not the old 401.
  - The last visible test covers a replay that still demands a fresh session.

## Relationships
- `tests/support/unit/install-interceptors.ts` — `installInterceptors()` is awaited after each fresh import of the http module, so the real interceptor chain is active.
- `tests/support/unit/msw-server.ts` — supplies the shared MSW `server`. This file adds its handlers to it per test.
- `tests/support/unit/fixtures.ts` — `aProblem(status, errors)` builds the problem-JSON bodies.

## Notes
- Each test calls `setActivePinia(createPinia())` and re-imports the http module, so store and module state do not leak between cases.
- To simulate a successful reauth, tests set `scenario.requiresReauth = false` before calling `resolveStepUp()`, so the replay succeeds.
- A replay is identified by counting prior `POST /checkout` entries in `requestLog`, so the log must be reset per test (it is).
- `waitForPrompt()` uses `vi.waitFor` because a bare microtask tick is not reliably late enough for the interceptor to open the prompt.
- The app modules under test (`@/infrastructure/http`, `@/infrastructure/http/reauth-prompt.ts`, `@/infrastructure/session.ts`, and the `admin-key` module) are imported directly by the spec; `orvalMutator` and `useReauthPromptStore` are the main entry points exercised.
