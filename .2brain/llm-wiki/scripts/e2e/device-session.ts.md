---
source: scripts/e2e/device-session.ts
source_sha256: dc860408cf3ad9ed2bac0be4187bd68697b40a292d57ea976929813df7ef6c06
context_sha256: 7f5852b4e250da128f648d8f6856a1ddf7da439291536854bf266ba08f0c1027
generated_at: 2026-12-29T05:47:42.030635+00:00
model: claude-code:claude-sonnet-5-5
---

# scripts/e2e/device-session.ts

## Purpose
Creates a "second device" server-side for end-to-end journeys: a login made with plain Node `fetch` that keeps its own session cookie (and, in `jwt` mode, its access token). Because there is no cookie jar, the Cypress page's own session is untouched. The kept cookie lets a spec prove that logout-everywhere or a password reset revoked a session, because a later refresh with it fails. The file is stateless and has no Cypress dependency, so the unit suite can test it without a browser.

## Key elements
- `SessionMode` – `'jwt' | 'cookie'`, the deployment's `NODE_SESSION_MODE`.
- `Device` – a plain value holding `apiUrl`, `mode`, `token` (empty in `cookie` mode) and `cookie` (`__Host-session=<credential>`). The spec passes it back in on every call.
- `DeviceResponse` – `{ status, body, device }`. A non-2xx is returned as data, not thrown.
- `DeviceCredentials` / `DeviceRequest` – input shapes for login and for a generic call.
- `deviceLogin(credentials)` – reads `GET /config` for the session mode, then posts `/account/login`. If a `totpSecret` is given and the answer has `mfaRequired`, it posts a code to `/account/login/2fa`. It returns a `Device`, and throws if the login is refused or issues no token (`jwt` mode) or no session cookie.
- `deviceRefresh(device)` – `POST /account/refresh` in `jwt` mode. In `cookie` mode, which has no refresh endpoint, it does `GET /account` instead. Both answer 200 while the session lives and 401 once it is revoked. It returns the updated device.
- `deviceRequest({ device, path, method, body })` – an authenticated call that sends the bearer token (when non-empty) and the cookie. It returns the device unchanged.
- `sessionCookieFrom(headers)` – extracts `__Host-session=<value>` from `Set-Cookie`. It returns `null` if the cookie is absent or empty (how a logout clears it).
- Private helpers: `tokenIn`, `parseJson`, `jsonOf`, `readSessionMode`, `answerChallenge`, `afterAnswer`.

## Relationships
- `scripts/e2e/totp.ts` – `deviceLogin` uses `loginTotpCodeFor(secret, apiUrl)` to answer the two-factor challenge.
- `cypress.config.ts` – holds the `cy.task` wiring that exposes these functions to specs.
- `tests/support/e2e/harness.ts`, `security-steps.ts` and `steps.ts` – these are listed as graph neighbors, which suggests they are the support layer that calls the tasks. The file itself does not say how.
- `tests/e2e/specs/journeys/ac17-copied-session-cookie.cy.ts` and `ac25-what-i-agreed-to.cy.ts` – journey specs that are graph neighbors, so they probably use the device flows.
- `tests/unit/scripts/e2e/device-session.spec.ts` – the unit test for this file.
- `tests/unit/scripts/contracts/shared-rules.spec.ts` – a contract spec that is also linked in the graph. This file does not show how.

## Notes
- `deviceRefresh` and `deviceRequest` never throw on non-2xx. Specs assert on `status` instead.
- `deviceRequest` returns the device as passed in, even after a logout that clears the cookie. The spec can then show that refreshing with the old cookie is refused.
- `deviceRefresh` updates the token (in `jwt` mode, on a successful response) and the cookie only when the answer carries new ones.
- `getSetCookie()` is used because `get('set-cookie')` would fold multiple cookies into one string.
- Bodies that are empty or not JSON, such as a proxy's HTML error page, parse to `null`.
