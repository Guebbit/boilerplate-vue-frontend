---
source: tests/unit/scripts/e2e/device-session.spec.ts
source_sha256: e2c276ced1dae1daad9a7c035df4f0ef415abe089de75dae4127a925100b8c3b
context_sha256: ebf00cbeaf9a99fdbd183a2c22d43066482d7df267e856e80e8302d6fed63d8e
generated_at: 2026-12-14T09:17:23.716856+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/scripts/e2e/device-session.spec.ts

## Purpose
Vitest unit tests for `scripts/e2e/device-session.ts`, a helper that models a second device holding its own session cookie in either `jwt` or `cookie` session mode. `fetch` is stubbed with hand-built responses, so the tests check what the device does with an answer (which cookie it keeps, when its token rotates), not network behavior.

## Key elements
- `answer(status, body, cookies)`: builds a `Response` with a JSON body (or none when `body` is `null`) and one `Set-Cookie` header per cookie line.
- `stubFetch(...responses)`: replaces global `fetch` via `vi.stubGlobal`, returns queued responses in order, and returns the recorded `{ url, init }` calls.
- `modeAnswer(mode)`: the `GET /config` response `{ session: { mode } }`.
- `device` / `cookieDevice`: fixture `Device` objects. The `jwt` fixture has an access token and a `__Host-session` refresh cookie. The `cookie` fixture has an empty token, and the cookie is the whole credential.
- Test groups:
  - `sessionCookieFrom`: extracts `__Host-session=...` from several `Set-Cookie` headers with attributes dropped. Returns `null` when the cookie is absent or cleared.
  - `deviceLogin`: keeps the token and cookie in `jwt` mode and only the cookie in `cookie` mode. Throws on an unknown mode (`no known mode`), a refused login (`a@b.c got 401`), or an MFA challenge with no token (`no token`).
  - `deviceRefresh`: in `jwt` mode, sends its own cookie to `/account/refresh` and returns a rotated device. In `cookie` mode, issues `GET /account` instead, since there is no refresh endpoint. A refused refresh (401) is returned as `{ status, device }` with the device unchanged.
  - `deviceRequest`: sends a bearer token plus cookie in `jwt` mode and only the cookie in `cookie` mode. It JSON-encodes the body. Non-2xx, empty (204), and non-JSON bodies come back as data (`body: null` where applicable) rather than throwing.

## Relationships
- Imports `deviceLogin`, `deviceRefresh`, `deviceRequest`, `sessionCookieFrom` and the `Device` type from `scripts/e2e/device-session.ts`, which is the only module under test.
- `tests/unit/scripts/contracts/shared-rules.spec.ts` is a graph neighbor, but this file has no visible import or interaction with it.

## Notes
- Fetch stubs are queue-based, so the order of responses must match the order of calls. `deviceLogin` expects `/config` first, then the login response.
- The `vi.stubGlobal` stubs are never restored in this file.
- In `jwt` mode, `deviceRefresh` and `deviceRequest` do not throw on refusal. They report the status and leave the device untouched.
