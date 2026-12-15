---
source: tests/unit/infrastructure/http/step-up.spec.ts
source_sha256: 4ef003c1fd3a1389ecc75ec8a51e4f94fd57bf1e08ffdf28848e1e370c79e929
context_sha256: 182c8ff9fa52c9ff44b3250baacd68c054a1e1fe4c0a5193b94c2ce2234fcac9
generated_at: 2026-12-14T12:21:32.032808+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/infrastructure/http/step-up.spec.ts

## Purpose
Unit tests for the `REAUTH_REQUIRED` step-up flow in the HTTP layer. The tests run through the real interceptor chain, with MSW standing in for a real server. This is the same approach `session-refresh.spec.ts` uses. A broken park-and-retry would not throw. It would leave a request hanging, or let an old-password request go through without step-up. The file belongs to the `account` module (`// requires-module: account`). `ReauthDialog.vue` is not mounted. The tests drive the dialog's outcome directly through `useReauthPromptStore()`.

## Key elements
- **Stub API (`http://api.test`)** with handlers registered on the shared MSW server in `beforeEach`:
  - `POST /checkout` answers a `REAUTH_REQUIRED` 401 or success, depending on the scenario. It can hold its answer on a promise, or fail the replay (the second call) with a chosen status and a `REPLAY_FAILED` problem.
  - `GET /orders` always returns a plain `UNAUTHORIZED` 401. It has nothing to step up and nothing to refresh.
  - `GET /export` returns the `REAUTH_REQUIRED` problem JSON as a Blob body, or CSV bytes on success.
- **State, reset before each test:**
  - `requestLog` records each request's route and authorization header.
  - `scenario` holds `requiresReauth`, `hold` and `replayStatus`.
  - `demandedMethods` sets `details.methods` on the 401.
- **`reauthProblem()` / `reauthRequired()`** build the `REAUTH_REQUIRED` 401 (`details.maxAge: 300`, plus optional `methods`) using `aProblem`.
- **`loadHttp()`** calls `vi.resetModules()`, stubs `VITE_API_URL`, imports a fresh `@/infrastructure/http`, and runs `installInterceptors()`.
- **`registerAccountCredential()`** registers the account module's session credential via `registerSessionCredential`. It is for the cookie-mode case, where `onUnauthorized` must not pre-empt the step-up.
- **`routes()`, `timesRequested()`, `waitForPrompt()`** are helpers. `waitForPrompt` uses `vi.waitFor` until `useReauthPromptStore().isOpen` is true.
- **Test cases visible:**
  - Parks the request, opens the prompt, and replays after `resolveStepUp()`.
  - Reads a Blob-bodied `REAUTH_REQUIRED` and replays the download.
  - Exposes `requiredMethods` from the 401 (`['otp']`), or `[]` when none are named or no prompt is open.
  - Two simultaneous 401s share one prompt: 4 requests in total, with both calls replayed.
  - `rejectStepUp()` rejects the parked request with a `REAUTH_REQUIRED` error and no replay.
  - A replay that fails for its own reason (422 or 503) rejects with that error, not the old `REAUTH_REQUIRED`.
  - A replay that still demands reauth does not retry a second time.

## Relationships
- `tests/support/unit/install-interceptors.ts`: provides `installInterceptors()`, called after each fresh module load to attach the interceptor chain.
- `tests/support/unit/msw-server.ts`: provides the shared MSW `server` that this file's handlers are registered on in `beforeEach`.
- `tests/support/unit/fixtures.ts`: provides `aProblem(status, errors)`, used to build problem bodies.
- It exercises `@/infrastructure/http` (`orvalMutator`), the `reauth-prompt` store, `@/infrastructure/session`, and the account module's credential store and module definition.

## Notes
- Each test calls `loadHttp()` for a fresh module graph, and a fresh Pinia is set up in `beforeEach`.
- Tests simulate a successful reauth by setting `scenario.requiresReauth = false` before calling `resolveStepUp()`.
- `waitForPrompt()` is used because `requestStepUp()` runs after at least one microtask past the mocked 401. A bare `Promise.resolve().then()` is not late enough.
- Replays are detected by counting `POST /checkout` calls. The second call counts as the replay.
