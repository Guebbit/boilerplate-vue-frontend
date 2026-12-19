---
source: src/modules/account/stores/credential.ts
source_sha256: 0a445efe0974192d28ffdac0bf36cf82b65caae55a82edabb3af5b2fe58c8b79
context_sha256: 7efa91356cc777765968caf5039e30743db39ff9bdcf53e06cf3ca9ca5aad476
generated_at: 2026-12-19T06:12:51.241661+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/account/stores/credential.ts

## Purpose
Pinia store (`useCredentialStore`) that holds what *proves* a session: an in-memory access token in `jwt` mode, or a flag over the HttpOnly cookie in `cookie` mode. It also handles the refresh that renews that proof, the idle and lifetime clocks, the cross-tab broadcast, and the ways a session ends. Who the visitor *is* (`viewer`, abilities, `isAuth`) stays in `src/infrastructure/session.ts`. `src/modules/account/module.ts` hands this store to the shell as the single `session` credential via `registerSessionCredential`.

## Key elements
- **`useCredentialStore`**: the Pinia store (id `credential`). The visible state and actions are:
  - `accessToken`: the access token, kept in memory only. The refresh token is an HttpOnly cookie the browser never exposes.
  - `mode` (`SessionConfigMode`): undefined until loaded. Everything that branches on it treats undefined as `jwt`.
  - `lifetimes`: `lifetimeSeconds` and `staffLifetimeSeconds` from the session config.
  - `rememberDays()`: the longest "remember me" tier in days, rounded up.
  - `cookieSession`: the client's own record that a `cookie`-mode session was granted.
  - `hasSession`: computed, true if either `accessToken` or `cookieSession` is set.
  - `sessionEpoch`: bumped by `clearSession`. It lets continuations that started before a clear detect they are stale and drop their result.
  - `idle` (`{ timeoutMs, endsAt }`): the staff idle clock, computed from the receipt time on this client's clock plus the seconds the server reports as left.
  - `lifetimeEndsAt`: when the staff lifetime cap ends the session. Activity cannot move it.
  - `idleSignal`: a counter bumped when the session ends for inactivity.
  - `setAccessToken(token, remember)`: stores the token and applies the remember choice.
  - `startCookieSession(remember)`: sets the cookie-mode flag and applies the remember choice.
  - `adoptSession(response, remember)`: the single entry point for login-shaped responses (login, 2FA, re-proof, password change). It picks the token or cookie path by mode. When `remember` is defined, it also posts `{ type: 'login' }` on the `BroadcastChannel`.
  - `loadSessionMode()`: reads `GET /config` through `loadConfig` to set `mode` and `lifetimes`. It always resolves, and a failed read is retried on the next call.
  - `reloadAbilities()`: single-flight re-read of `GET /account`, sent passive. It is meant for use after a 403. It fails quietly, never rejects, and is skipped when there is no viewer.
- **Module-level helpers**:
  - `sessionChannel`: a `BroadcastChannel('session')`, or `undefined` where unsupported.
  - `isDefinitiveAuthFailure(error)`: true only for a 401 or 403, read from either `error.response.status` or `error.status`. Network errors, timeouts and 5xx do not count.
  - `applyRememberChoice(remember, days)`: sets, deletes or leaves alone the JS-written `rememberMe` cookie.
  - `SERVER_STAMP_INTERVAL_MS` (60 000): how stale the server's activity stamp may be.
- Imported API calls: `getAccount`, `refreshToken`, `logout`, `logoutAll`, `touchSession`. Their use falls in the part of the file past what is shown here.

## Relationships
- **`src/modules/account/components/IdleSessionDialog.vue`**: reacts to `idleSignal` with a toast and a redirect.
- **`src/modules/account/module.ts`**: registers this store as the shell's session credential.
- The sibling stores (`auth.ts`, `profile.ts`, `reauth.ts`, `two-factor.ts`, `deletion-restore.ts`), `session-refresh.ts`, `AccountStorageRows.vue`, `index.ts` and the specs (`auth-login-mfa`, `auth-login-restore`, `auth-session`, `idle-clock`, `account-storage-rows`) are graph neighbors. Their exact use of this store is not visible in the shown portion of the file.

## Notes
- The `isAuth` hint cookie is set by the backend, with the same lifetime as the session cookie. This store only reads it and clears it on sign-out. It sets only the `rememberMe` cookie.
- The `Secure` flag on the `rememberMe` cookie follows `location.protocol`, not a build flag, because a `Secure` cookie is dropped on plain HTTP and would break the dev server.
- Until `loadSessionMode` succeeds, the store behaves as `jwt`, so an unreachable backend never invents a cookie session.
- Cross-tab sync degrades quietly where `BroadcastChannel` is missing. There is no polyfill or retry.
- The `idle` and `lifetimeEndsAt` clocks are `undefined` for customers, whose sessions never idle out.
