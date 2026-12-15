---
source: tests/unit/infrastructure/http/step-up.spec.ts
source_sha256: 9084edd81db37efb9d2a0f2181a40550190e1438d142bfe4baefe1fea35c2ae2
context_sha256: 182c8ff9fa52c9ff44b3250baacd68c054a1e1fe4c0a5193b94c2ce2234fcac9
generated_at: 2026-12-15T05:33:52.291225+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/infrastructure/http/step-up.spec.ts

## Purpose
Unit spec for the `REAUTH_REQUIRED` step-up flow in the HTTP layer. It runs requests through the real interceptor chain against a stubbed MSW server. This is because a broken park-and-retry doesn't throw. It just leaves a request hanging or lets a request go through without a step-up. The reauth dialog is not mounted. The tests drive its outcome directly through `useReauthPromptStore()`.

## Key elements
- **`API`**: origin of the stub API (`http://api.test`).
- **`requestLog` / `LoggedRequest`**: ordered record of each request the stub saw (route and `authorization` header).
- **`Scenario` / `scenario`**: per-test server behavior.
  - `requiresReauth` can be flipped to `false` mid-test to simulate a successful reauth.
  - `hold` keeps a challenge on the wire.
  - `replayStatus` makes the second `/checkout` call fail with that status.
- **`demandedMethods`**: extra proofs the 401 asks for, sent as `details.methods`.
- **`reauthProblem()` / `reauthRequired()`**: build the `REAUTH_REQUIRED` 401 problem (`maxAge: 300`) using `aProblem`.
- **`handlers`**: MSW handlers for three routes.
  - `POST /checkout`: returns the reauth 401, the replay failure, or `{ orderId: 'o1' }`.
  - `GET /orders`: a plain `UNAUTHORIZED` 401 with nothing to step up.
  - `GET /export`: returns a problem-JSON 401 as a Blob body, or CSV on success.
- **`registerAdminKeyCredential(http)`**: registers the admin-key session credential and signs in with a key. It exists for the held-session case, where `onUnauthorized` must not pre-empt the step-up. It passes `http` through and sets `heldCredential`.
- **`loadHttp()`**: calls `vi.resetModules()`, stubs `VITE_API_URL`, imports a fresh `@/infrastructure/http`, and calls `installInterceptors()`.
- **`routes()` / `timesRequested()`**: helpers to assert request order and the `/checkout` count.
- **`waitForPrompt()`**: `vi.waitFor` until `useReauthPromptStore().isOpen` is true.
- **`beforeEach`**: registers the handlers on the shared server, sets up a fresh Pinia, and resets the log, scenario and methods.

The `describe` block covers these cases, all visible in this excerpt:
- Park, open the prompt, and replay after `resolveStepUp()`.
- Blob-bodied `REAUTH_REQUIRED` responses are read and the download is replayed.
- `requiredMethods` reflects `details.methods`. It is `[]` when the 401 names none, or when no prompt is open.
- Two simultaneous 401s share one prompt, and both replay (4 `/checkout` requests in total).
- `rejectStepUp` rejects the parked request without a replay.
- A replay that fails with 422 or 503 rejects with its own error (`REPLAY_FAILED`, `field: 'email'`) and not the old `REAUTH_REQUIRED`.

## Relationships
- `tests/support/unit/install-interceptors.ts`: `installInterceptors()` is called after each fresh module load to wire up the interceptor chain.
- `tests/support/unit/msw-server.ts`: the shared `server` is exported from here, and this file registers its `handlers` on it before each test.
- `tests/support/unit/fixtures.ts`: `aProblem` builds the problem-JSON bodies.

## Notes
- Modules are reset on each `loadHttp()`, so every test gets a fresh http module. Pinia is re-created in `beforeEach`.
- Use `waitForPrompt()` and not a bare microtask. The interceptor's `requestStepUp()` runs after at least one microtask past the mocked 401.
- Replay detection in the `/checkout` handler counts requests in `requestLog`. The second `/checkout` call is the replay.
- The app modules under test (`@/infrastructure/http`, the reauth prompt store, the session store and the admin-key module) are imported directly, not through the support files.
