---
source: tests/unit/scripts/e2e/device-session.spec.ts
source_sha256: e2c276ced1dae1daad9a7c035df4f0ef415abe089de75dae4127a925100b8c3b
context_sha256: 2416bd9a3c230121be6a2aa0f095c3236ac87256e00cb1233a21c2cac0451115
generated_at: 2026-12-14T12:33:22.224861+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/scripts/e2e/device-session.spec.ts

## Purpose
Unit tests for `scripts/e2e/device-session.ts`, a helper that models a second "device" holding its own session cookie in either `jwt` or `cookie` session mode. `fetch` is stubbed with hand-built `Response` objects, so the tests check what the device does with an answer (which cookie it keeps, when its token rotates) rather than anything about the network.

## Key elements
- `answer(status, body, cookies)`: builds a `Response` with a JSON body (or no body when `null`) and one `Set-Cookie` header per cookie string.
- `stubFetch(...responses)`: replaces global `fetch` via `vi.stubGlobal`, serves the queued responses in order, and returns the recorded `{ url, init }` calls.
- `modeAnswer(mode)`: the `GET /config` response of `{ session: { mode } }`.
- `device` and `cookieDevice`: fixture `Device` objects. The `jwt` device has an access token and a refresh cookie. The `cookie` device has an empty token and a `ses_abc` session cookie.
- Test suites:
  - `sessionCookieFrom`: extracts `__Host-session=...` from several `Set-Cookie` headers and drops the attributes. It returns `null` when no cookie was set or when the cookie was cleared.
  - `deviceLogin`:
    - In `jwt` mode it keeps the token from the body and the refresh cookie.
    - In `cookie` mode it keeps the cookie and no token.
    - It throws on an unknown mode (`no known mode`), a refused login (`a@b.c got 401`), and an MFA challenge with no token (`no token`).
  - `deviceRefresh`:
    - In `jwt` mode it sends its own cookie to `/account/refresh` and returns the rotated device.
    - In `cookie` mode it calls `GET /account`, since there is no refresh endpoint, and returns the device unchanged.
    - A refused refresh (401) comes back as `{ status, device }` with the device unchanged, not as a throw.
  - `deviceRequest`:
    - It sends the `Bearer` token and the cookie, plus a JSON body.
    - In `cookie` mode it sends only the cookie, with no `Authorization` header.
    - Non-2xx statuses, empty bodies and non-JSON bodies are returned as data (`body: null` for non-JSON), not thrown.

## Relationships
- Tests `scripts/e2e/device-session.ts`, importing `deviceLogin`, `deviceRefresh`, `deviceRequest`, `sessionCookieFrom` and the `Device` type.
- The other neighbors, `src/modules/users/tests/user-target-view.spec.ts` and `tests/unit/scripts/contracts/shared-rules.spec.ts`, are not referenced in this file. They are only related through the dependency graph.

## Notes
- The tests rely on the call order of the stubbed `fetch`. `deviceLogin` first requests the mode (`GET /config`), then logs in.
- `vi.stubGlobal('fetch', ...)` is called in each test and never restored in this file.
- The cookie name `__Host-session` is hard-coded in the fixtures and assertions.
