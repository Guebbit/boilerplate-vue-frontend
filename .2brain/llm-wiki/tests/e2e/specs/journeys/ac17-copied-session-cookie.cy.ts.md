---
source: tests/e2e/specs/journeys/ac17-copied-session-cookie.cy.ts
source_sha256: 34ad85064848e0667ba637eba86d282c47eb5b4ea69357d9a6352923a456a1ed
context_sha256: 7ade5463ff3232642661110e283b0e3fa18e7c96adafcd6bc981201e469c662a
generated_at: 2026-12-14T11:44:40.805610+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/e2e/specs/journeys/ac17-copied-session-cookie.cy.ts

## Purpose
Cypress journey test for acceptance criterion AC17, "Someone copied my session cookie". It checks two things: (1) in `jwt` session mode, an old refresh cookie replayed after the rotation grace window is refused (401) and revokes every session of the account, including the current tab's. (2) In both modes, logging out kills the session on the server, so a cookie copied before logout can no longer refresh. The file requires the `account` module (`// requires-module: account`).

## Key elements
- `PAST_GRACE_MS` (11 000 ms): a delay longer than the backend's 10 s rotation grace window (`NODE_TOKEN_ROTATION_GRACE_MS`).
- `thiefWith(cookieValue)`: builds a `Device` from `apiUrl` and `sessionMode` (read with `cy.env`). It has an empty token and only the copied `__Host-session=<value>` cookie, and `mode` is `cookie` or `jwt`.
- `refreshCookieValue()`: reads the `__Host-session` cookie, asserts it exists, and yields its value.
- `loginRememberingMe()`: logs in as `cy.accountOf('user')` through `/en/login` with the "remember me" checkbox ticked, then waits for `#home-page`.
- Test 1, "an old cookie replayed after the grace window…":
  - It is skipped unless the mode is `jwt`, via `skipUnlessSessionMode(this, 'jwt')`. It uses a regular `function` so that `this.skip()` works.
  - It copies the cookie and reloads, waiting for `POST **/account/refresh` to return 200 and for the cookie to change.
  - It calls `letTimePass(PAST_GRACE_MS)`, then replays the copy with `refreshDevice` and expects 401.
  - Finally it visits `/en/profile` and expects a redirect to `/login` with `#login-page` present.
- Test 2, "logging out kills the session on the server…": it logs in and copies the cookie, then calls `cy.logout()` and expects `[data-test=nav-login-link]`. Replaying the copy through `refreshDevice` must return 401. It runs in every session mode.
- `beforeEach`: visits `/en` and calls `cy.restore()`.

## Relationships
- `tests/support/e2e/harness.ts`: provides `refreshDevice` (the Node-side request the thief makes), `skipUnlessSessionMode`, and the `Device` type.
- `tests/support/e2e/security-steps.ts`: provides `letTimePass`, which moves past the grace window. The header says this is done either by moving the demo backend's clock or by really waiting on the live profile.
- `scripts/e2e/device-session.ts`: not imported here. By name it is related to the device/session support behind `refreshDevice`, but this file shows no direct interaction.

## Notes
- Rotation and reuse detection belong to the refresh token. A `cookie`-mode session id never rotates, so there is no "old copy" to replay and the first test is skipped in that mode.
- The header says the live profile adds a cross-origin app-to-backend cookie (`E2E_APP_PORT` to `E2E_LIVE_BACKEND_PORT`).
- `cy.step`, `cy.accountOf`, `cy.restore` and `cy.logout` are custom Cypress commands defined elsewhere.
