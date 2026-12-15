---
source: scripts/e2e/device-session.ts
source_sha256: dc860408cf3ad9ed2bac0be4187bd68697b40a292d57ea976929813df7ef6c06
context_sha256: 7d4728eda426c951a21ba28ffe68cce79c5b9a4700c68a3203a52ec1a6cd3e61
generated_at: 2026-12-14T09:35:00.365014+00:00
model: claude-code:claude-sonnet-5-5
---

# scripts/e2e/device-session.ts

## Purpose
Creates a "second device" server-side for Cypress E2E journeys: a login with its own session cookie (and, in `jwt` mode, access token), made via plain Node `fetch` (no cookie jar), so the browser page's own session is untouched. The kept cookie is what lets specs prove that a logout-everywhere or password reset revokes a session, by showing a later refresh fails. It is Cypress-free so unit tests can cover it without a browser.

## Key elements
- `SessionMode` (`'jwt' | 'cookie'`): the deployment's `NODE_SESSION_MODE`, read from `GET /config` (`session.mode`).
- `Device`: plain value holding `apiUrl`, `mode`, `token` (empty in `cookie` mode) and `cookie` (`__Host-session=<credential>`).
- `DeviceResponse`: `{ status, body, device }`. Non-2xx statuses are returned as data, not thrown.
- `DeviceCredentials` / `DeviceRequest`: input shapes for login and request.
- `sessionCookieFrom(headers)`: exported. Extracts `__Host-session=<value>` from `Set-Cookie` via `getSetCookie()`. Returns `null` if absent or empty (how a logout clears it).
- `deviceLogin(credentials)`: reads the session mode, posts `/account/login`, answers a 2FA challenge if `totpSecret` is given, and returns a `Device`. Throws if the login is refused or yields no token (in `jwt` mode) or no session cookie.
- `deviceRefresh(device)`: in `jwt` mode, `POST /account/refresh`. In `cookie` mode, `GET /account` (no refresh endpoint exists). Returns status, body and the device updated with any rotated token or cookie.
- `deviceRequest({ device, path, method, body })`: authenticated call sending `Authorization: Bearer` (when a token exists) plus the `Cookie` header. Returns the device unchanged.
- Internal helpers: `readSessionMode`, `answerChallenge`, `tokenIn`, `parseJson`, `jsonOf`, `afterAnswer`.

## Relationships
- `scripts/e2e/totp.ts`: `loginTotpCodeFor(secret, apiUrl)` produces the code posted to `/account/login/2fa` for accounts with a challenge.
- `cypress.config.ts`: the file's header says the Cypress wiring for these functions lives there.
- `tests/unit/scripts/e2e/device-session.spec.ts`: unit suite that exercises this file without a browser.
- `tests/support/e2e/harness.ts`, `security-steps.ts`, `steps.ts`, and the journey specs `ac17-copied-session-cookie.cy.ts` and `ac25-what-i-agreed-to.cy.ts`: part of the Cypress side that drives devices in journeys. The file does not import them.

## Notes
- Stateless by design: the spec holds the `Device` and passes it into each call. Two devices are just two values, and nothing is stored in the Cypress node process.
- `deviceRequest` deliberately returns the *old* device. A request never rotates the token, and after a logout the old cookie is kept so a later refresh can be shown to be refused.
- `afterAnswer` only takes a new token when the response is OK and the mode is `jwt`. It takes a new cookie whenever the response sets a non-empty one.
- In `answerChallenge`, a response is returned as is unless a `totpSecret` is given, the response is OK, and its body has `mfaRequired: true`. A 2FA account logged in without a secret therefore throws from `deviceLogin`.
