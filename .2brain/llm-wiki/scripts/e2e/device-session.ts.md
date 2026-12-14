---
source: scripts/e2e/device-session.ts
source_sha256: dc860408cf3ad9ed2bac0be4187bd68697b40a292d57ea976929813df7ef6c06
context_sha256: 6f5286500695bc9cd1419545e381aef6193c48857ce5030a9014e131511c636e
generated_at: 2026-12-14T07:47:21.320755+00:00
model: claude-code:claude-sonnet-5-5
---

# scripts/e2e/device-session.ts

## Purpose
Simulates a "second device" for end-to-end tests using plain Node `fetch`, outside the browser. Each device logs in on its own and keeps its own session cookie (and, in `jwt` mode, access token). This leaves the Cypress page's session untouched. Specs can then check that a logout-everywhere or password reset invalidates the other device, by seeing its refresh fail. The file has no Cypress dependency, so unit tests can cover it without a browser.

## Key elements
- `SessionMode` — `'jwt' | 'cookie'`, mirroring `NODE_SESSION_MODE`.
- `Device` — `{ apiUrl, mode, token, cookie }`. `token` is empty in `cookie` mode. `cookie` is a `__Host-session=<value>` header value.
- `DeviceResponse` — `{ status, body, device }`. Non-2xx statuses are returned as data, not thrown. `device` is the state after the call.
- `DeviceCredentials` / `DeviceRequest` — input shapes for login and request.
- `deviceLogin(credentials)` — reads `GET /config` for the session mode, then posts to `/account/login`. If a `totpSecret` is given and the response is `mfaRequired`, it posts a code to `/account/login/2fa`. It returns a `Device`. It throws if the login is refused or yields no cookie, or no token in `jwt` mode.
- `deviceRefresh(device)` — in `jwt` mode, `POST /account/refresh`. In `cookie` mode there is no refresh endpoint, so it calls `GET /account` instead, which is 200 while the session lives and 401 once revoked. It returns status, body and the rotated device.
- `deviceRequest({ device, path, method, body })` — an authenticated call that sends the `Authorization: Bearer` header (when a token exists) and the `Cookie` header. It returns the device unchanged.
- `sessionCookieFrom(headers)` — extracts `__Host-session` from `Set-Cookie` via `getSetCookie()`. It returns `null` if the cookie is absent or empty, which is how a logout clears it.
- Private helpers: `tokenIn`, `parseJson`, `jsonOf`, `readSessionMode`, `answerChallenge` and `afterAnswer`.

## Relationships
- `scripts/e2e/totp.ts`: `loginTotpCodeFor(secret, apiUrl)` supplies the code for the second login step.
- `cypress.config.ts`: per the header comment, the Cypress-side wiring of this module lives there.
- `tests/support/e2e/harness.ts`: neighbor in the graph. The header says Cypress-side support lives under `tests/support/e2e/`, and this file is deliberately kept out of it. No specific call is visible in this file.
- `tests/unit/scripts/e2e/device-session.spec.ts`: the unit suite that exercises this module without a browser.

## Notes
- It is stateless by design. The spec holds the `Device` and passes it into every call, so two devices are just two values. Nothing is stored in the Cypress node process.
- `deviceRequest` never rotates the token or cookie. After a logout the old cookie stays on the returned device, so the spec can show that a refresh with it is refused.
- `deviceRefresh` and `deviceLogin` update the token only in `jwt` mode on an OK response. The cookie is replaced only when the response sets a non-empty one.
- `parseJson` returns `null` for empty or non-JSON bodies, such as a proxy's HTML error page.
