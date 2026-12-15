---
source: src/modules/account/tests/session-refresh.spec.ts
source_sha256: c6b02ed19ceddddad2561b488b1697988d565946c71416fcba3ea968b47d1fb5
context_sha256: 78ffe1f79088ff3166560c9ba3fdd497306d0802d901c759906735d1dd064a7b
generated_at: 2026-12-14T10:29:32.284479+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/account/tests/session-refresh.spec.ts

## Purpose
Unit-level spec for the 401 → refresh → replay flow, driven through the real axios interceptor chain against an MSW node server instead of a stubbed adapter. It exists because a broken refresh is invisible to types and to e2e tests: it doesn't throw, it just logs the user out later. It complements `tests/unit/infrastructure/http/http.spec.ts`, which covers error normalisation with plain stubs.

## Key elements
- `API` / `FRESH_TOKEN`: base URL (`http://api.test`) the handlers are mounted on, and the token a successful refresh returns (the replay must carry it).
- `EXCLUDED_PATHS` / `ABSOLUTE_EXCLUDED_URL`: endpoints that must never trigger a refresh (login, signup, password reset, 2FA, restore). The contract marks them `x-no-refresh`, which the generated route table carries as `noRefresh`. A first test holds the list equal to those rows. The absolute URL checks that an absolute-URL caller gets the same exclusion.
- `Scenario` / `defaultScenario()` / `scenario`: per-test server behaviour. A case sets only the field it is about. The fields are:
  - `refreshBudget`
  - `refreshOmitsToken`
  - `protectedAccepts`
  - `protectedIdle`
  - `protectedForbidden`
  - `abilitiesForbidden`
  - `idleNeedsToken`
  - `publicPage`
  - `refreshServerError`
  - `heldOrders` and `heldRefresh` (promises that hold the next answer, so late 401s and mid-refresh changes are deterministic without timers)
- `requestLog` / `LoggedRequest`: the server's own record of arrivals (`METHOD /path` plus the `Authorization` header). Assertions read this, since a refresh attempt can't be observed from the caller's side.
- `crossOriginHeaders(request)`: echoes CORS headers so jsdom's XHR accepts cross-origin responses.
- `unauthorized(message, headers?)`: builds a 401 response from `aProblem`.
- `handlers`: MSW stubs for:
  - `POST /account/refresh`: succeeds while the budget lasts, then 401. It can also answer 500 or `200` with no token.
  - `GET /orders`: the protected route. It can answer 401, `401 SESSION_IDLE`, 403, or a public-page response.
  - `GET /account`: the abilities read.
  - the CORS preflight for the absolute URL.
  - every excluded path, answering 401.
  - `DELETE /account/sessions`: a 401 here is an expired token, so it must refresh and replay.

## Relationships
- `tests/support/unit/msw-server.ts`: provides the shared `server` that these handlers are registered on before each test.
- `tests/support/unit/install-interceptors.ts`: `installInterceptors` wires the real interceptors under test.
- `tests/support/unit/fixtures.ts`: `aProblem` builds the error envelopes the stubs reject with.
- `src/modules/account/stores/credential.ts`: `useCredentialStore` is imported, and a fresh Pinia is created for tests. A helper registers the account's credential on a freshly imported session module.
- `src/modules/account/module.ts`: a graph neighbour, but no interaction is visible in the shown portion of the file.

## Notes
- The stub endpoints and the excluded-path list must stay in sync with the API contract's `x-no-refresh` markings. The first test enforces this.
- Excluded paths answer 401 on purpose. For them a 401 is a normal business outcome, so a refresh would add a round trip and could show a misleading session-expired state.
- The file is part-way through its setup code in the shown portion. The test cases themselves are not described here.
