---
source: src/modules/account/stores/credential.ts
source_sha256: a56e19f959edf193bc9483a88edd37396a5ee7d0759922f8783cff501ae7631f
context_sha256: 7efa91356cc777765968caf5039e30743db39ff9bdcf53e06cf3ca9ca5aad476
generated_at: 2026-12-24T23:33:18.899773+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/account/stores/credential.ts

## Purpose
Pinia store (`useCredentialStore`) that owns what *proves* a session: an in-memory access token in `jwt` mode, or a flag over the HttpOnly cookie in `cookie` mode. It also covers refresh, the idle and lifetime clocks, the cross-tab broadcast, and the ways a session ends. `src/modules/account/module.ts` hands it to the shell as the single `session` credential (`registerSessionCredential`). Who the visitor *is* (`viewer`, abilities, `isAuth`) stays in `src/infrastructure/session.ts`.

## Key elements
- **`useCredentialStore`**: the Pinia setup store (id `credential`). The visible state is:
  - `accessToken`: in memory only. The refresh token is an HttpOnly cookie the browser never exposes.
  - `mode`: `SessionConfigMode`. It is `undefined` until the config loads, and everything that branches on it treats that as `jwt`.
  - `lifetimes`: `lifetimeSeconds` and `staffLifetimeSeconds` from the session config.
  - `rememberDays()`: the longest "remember me" tier in days, rounded up.
  - `cookieSession`: the client's own record that a cookie-mode session was granted.
  - `hasSession`: computed, true if there is an access token or `cookieSession`.
  - `sessionEpoch`: bumped by `clearSession`, so continuations that started before a clear can detect they are stale and drop their result.
  - `idle`: `{ timeoutMs, endsAt }` for the staff idle clock. `endsAt` is the receipt time plus the seconds the server said were left, on the client's clock.
  - `lifetimeEndsAt`: when the staff lifetime cap ends the session. Activity can't move it.
  - `idleSignal`: a counter bumped when the session ended for inactivity.
- **`setAccessToken(token, remember?)`**: stores the token and applies the "remember me" choice.
- **`startCookieSession(remember?)`**: the cookie-mode counterpart of `setAccessToken`.
- **`adoptSession(response, remember?)`**: the single entry point for login-shaped responses (login, 2FA, re-proof, password change). It picks the token or cookie path by mode. When `remember` is defined (a real sign-in), it posts `{ type: 'login' }` on the `session` `BroadcastChannel` so other tabs re-read who they are.
- **`loadSessionMode()`**: reads `GET /config` once per tab via `loadConfig()`. It always resolves, and a failed read is dropped and retried on the next call.
- **`reloadAbilities()`**: single-flight re-read of `GET /account` after a 403, sent passive. It fails quietly, keeps the existing rules, and is skipped when there is no viewer. Only the start of its body is visible in this excerpt.
- **Module-level helpers**:
  - `sessionChannel`: a `BroadcastChannel('session')`, or `undefined` where unsupported.
  - `isDefinitiveAuthFailure(error)`: true only for a 401 or 403, read from either the raw axios `response.status` or the envelope's `status`.
  - `applyRememberChoice(remember, days)`: `true` sets the `rememberMe` cookie, `false` deletes it, `undefined` leaves it alone.
  - `SERVER_STAMP_INTERVAL_MS` (60 000): how stale the server's activity stamp may be.

## Relationships
- **Imports**:
  - `@api` (`getAccount`, `refreshToken`, `logout`, `logoutAll`, `touchSession`).
  - `infrastructure/config` (`loadConfig`).
  - `infrastructure/http/*` (`envelope`, `etag` for `clearEtags`, `passive` for `asPassive`, and the retry request-config type).
  - `infrastructure/browser-storage` (cookie names).
  - `infrastructure/session` (`useSessionStore`, the viewer and abilities side).
  - `@guebbit/js-toolkit` cookie helpers.
- **`src/modules/account/module.ts`** registers this store as the shell's `session` credential.
- **`src/modules/account/components/IdleSessionDialog.vue`** reacts to `idleSignal` with a toast and a redirect.
- The file is also related in the graph to the sibling stores `auth.ts`, `reauth.ts`, `two-factor.ts`, `profile.ts` and `deletion-restore.ts`, to `session-refresh.ts`, to `AccountStorageRows.vue` and to `index.ts`. The visible portion doesn't show the details of those interactions.
- The specs `auth-session`, `auth-login-mfa`, `auth-login-restore`, `idle-clock` and `account-storage-rows` cover its behavior.

## Notes
- The `isAuth` hint cookie belongs to the backend and shares the session cookie's lifetime. This store reads it to decide whether to restore, and clears it with a session. In `cookie` mode, a dead session's cookie can be cleared alone, and the hint waits for the next 401.
- The `rememberMe` marker is the app's only JS-written session cookie. Its `Secure` flag follows `location.protocol`, because a `Secure` cookie is dropped on plain HTTP and would break the dev server. Without a known lifetime it is a browser-session cookie.
- Cross-tab sync degrades silently when `BroadcastChannel` is missing.
- The idle and lifetime clocks use the client's receipt time, not the server's timestamps, because the browser's clock may be wrong.
