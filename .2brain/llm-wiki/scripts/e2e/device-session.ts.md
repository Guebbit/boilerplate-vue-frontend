---
source: scripts/e2e/device-session.ts
source_sha256: dc860408cf3ad9ed2bac0be4187bd68697b40a292d57ea976929813df7ef6c06
context_sha256: 1bb6127c396a8d1f70d39e25d52387a24f91b38aafc5025fec4e08f6e0d0ae8c
generated_at: 2026-12-29T05:03:28.086442+00:00
model: claude-code:claude-sonnet-5-5
---

# scripts/e2e/device-session.ts

## Purpose
Simulates a "second device" for E2E journeys by logging in server-side with plain Node `fetch`. The device keeps its own session cookie (and, in `jwt` mode, its access token), so the page's own session in the browser is untouched. Specs use it to prove that logout-everywhere or a password reset invalidates other sessions, by showing the device's refresh failing afterwards. It has no Cypress dependency, so the unit suite can test it without a browser.

## Key elements
- `SessionMode` – `'jwt' | 'cookie'`, matching the deployment's `NODE_SESSION_MODE`.
- `Device` – plain value holding `apiUrl`, `mode`, `token` (empty in `cookie` mode) and `cookie` (`__Host-session=<credential>`).
- `DeviceResponse` – `{ status, body, device }`. Non-2xx statuses are returned as data, not thrown.
- `DeviceCredentials` / `DeviceRequest` – input shapes for login and generic requests.
- `deviceLogin(credentials)` – reads the session mode from `GET /config`, then calls `POST /account/login`. If a `totpSecret` is given and the answer has `mfaRequired`, it completes `POST /account/login/2fa` with a generated code. It returns a `Device`, and throws if the login is refused or yields no session cookie, or no token in `jwt` mode.
- `deviceRefresh(device)` – in `jwt` mode, `POST /account/refresh`. In `cookie` mode there is no refresh endpoint, so it does `GET /account` instead. Returns the status, body and the device updated with any rotated token or cookie.
- `deviceRequest({ device, path, method, body })` – an authenticated call that sends the `Authorization: Bearer` header when a token exists, plus the cookie. It returns the device unchanged.
- `sessionCookieFrom(headers)` – extracts `__Host-session=<value>` from `Set-Cookie` headers, or `null` if it is absent or empty (which is how logout clears it).

## Relationships
- `./totp` (`scripts/e2e/totp.ts`) – `loginTotpCodeFor` supplies the 2FA code during `deviceLogin`.
- `cypress.config.ts` – hosts the `cy.task` wiring that exposes these functions to specs.
- `tests/support/e2e/harness.ts` – a neighbor in the graph. The file doesn't show how the two interact.
- `tests/unit/scripts/e2e/device-session.spec.ts` – the unit spec for this file.
- `tests/unit/scripts/contracts/shared-rules.spec.ts` – a neighbor in the graph. The file doesn't show how the two interact.

## Notes
- It is stateless. The spec passes the `Device` into every call and keeps the returned `device`. Two devices are just two values, and nothing is stored in the Cypress node process.
- `deviceRequest` never updates the device. It deliberately keeps the old cookie after a logout so the spec can show that a refresh with it is now refused.
- It uses `headers.getSetCookie()`, because `get('set-cookie')` would fold multiple cookies into one string.
- `parseJson` returns `null` for empty or non-JSON bodies, such as a proxy's HTML error page.
