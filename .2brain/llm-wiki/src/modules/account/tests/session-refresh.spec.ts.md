---
source: src/modules/account/tests/session-refresh.spec.ts
source_sha256: 506d94596bc0ea371717c605f650df11cf7e918f60106d96d97e3ea6de8b7c25
context_sha256: 71fdce8aeae355c9fa74da47f2893a0219c40e06bff41d82e21e0f62949f3e60
generated_at: 2026-12-24T23:36:10.966342+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/account/tests/session-refresh.spec.ts

## Purpose
Tests the 401 → refresh → replay flow of the HTTP client through the real axios interceptor chain, against a real HTTP server (MSW's node interceptor) rather than a stubbed adapter. A broken refresh does not throw. It logs the user out later, so neither types nor the e2e suite would catch it. The file header says it complements `tests/unit/infrastructure/http/http.spec.ts`, which covers error normalisation with plain unit stubs.

## Key elements
- `API` / `FRESH_TOKEN`: the base URL (`http://api.test`) the handlers are mounted on, and the token a successful refresh returns. The replay must carry that token.
- `EXCLUDED_PATHS`: account endpoints that must never trigger a refresh. These include login, signup, password reset, 2FA, and restore. The contract marks them `x-no-refresh`, and the generated route table carries that as `noRefresh`. The header says the first test holds this list equal to those rows.
- `ABSOLUTE_EXCLUDED_URL`: the same exclusion written as an absolute URL (`https://api.example.com/account/login`). It checks that absolute URLs get the same treatment. It crosses origins, so it needs CORS handling.
- `Scenario` / `defaultScenario()`: the per-test server behaviour. Each case sets only the field it is about, and the rest stay at defaults.
  - Refresh behaviour: `refreshBudget`, `refreshOmitsToken`, `refreshServerError`.
  - Protected-route answers: `protectedAccepts`, `protectedIdle` (401 `SESSION_IDLE`), `protectedForbidden` (403), `idleNeedsToken`, `publicPage`.
  - `GET /account` failing with a 403: `abilitiesForbidden`.
  - One-shot gates: `heldOrders` and `heldRefresh` are promises that hold the next answer. They make late-401 and mid-refresh-change races deterministic without timers.
- `requestLog` / `LoggedRequest`: the server's own record of arrivals (`METHOD /pathname`, plus the `Authorization` header). Assertions read it, because a refresh attempt can't be seen from the caller's side without stubbing the code under test.
- `crossOriginHeaders(request)`: echoes the origin and headers back as CORS response headers for cross-origin calls from jsdom's XMLHttpRequest. It echoes them because credentialed calls refuse a wildcard.
- `unauthorized(message, headers?)`: builds the 401 reject envelope with `aProblem` and code `UNAUTHORIZED`.
- `handlers`: the MSW stubs.
  - `POST /account/refresh`: succeeds while the budget lasts, then returns 401.
  - `GET /orders`: the protected route. It returns 401 until it is told to accept and is given `Bearer fresh-token`.
  - `GET /account`: returns the profile with abilities.
  - A preflight handler for the absolute URL, which answers 204 with the CORS headers.
  - A 401 `POST` handler for every excluded path.
  - `DELETE /account/sessions`: behind auth, so its 401 must trigger refresh-and-replay, unlike the excluded paths.

## Relationships
- `tests/support/unit/msw-server.ts`: supplies the shared MSW `server` that these handlers are registered on.
- `tests/support/unit/install-interceptors.ts`: `installInterceptors` is imported to wire up the interceptor chain under test.
- `tests/support/unit/fixtures.ts`: `aProblem` builds the error envelopes in the 401/403 responses.
- `tests/support/unit/config-answer.ts`: `configAnswer` is imported. The visible portion doesn't show how it is used.
- `src/modules/account/stores/credential.ts`: `useCredentialStore` is imported. The header suggests the test registers the account's credential on a fresh store.
- `src/modules/account/module.ts`: a graph neighbour. The visible portion has no direct import of it.

## Notes
- The tests assert on what the server received, not on stubbed calls.
- The header says `_refreshed` must stop a second refresh round, and the replay must go back through the same axios instance.
- Handler state lives in module-level `scenario` and `requestLog`, which are reset before each case.
- A 401 on an excluded path is an ordinary business outcome (wrong password, expired reset link). Refreshing there would add a round trip and could produce a misleading session-expired state.
- The file also imports `useSessionStore`, `useReauthPromptStore`, `ROUTES` from `@api/routes`, cookie helpers from `@guebbit/js-toolkit`, and Pinia.
