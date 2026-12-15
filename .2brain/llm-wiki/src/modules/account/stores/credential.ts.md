---
source: src/modules/account/stores/credential.ts
generated_at: 2026-12-14T10:14:33.852469+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/account/stores/credential.ts

## Purpose
Pinia store (`useCredentialStore`) that holds what *proves* a session: an in-memory access token in `jwt` mode, or a flag over the HttpOnly cookie in `cookie` mode. It also owns the refresh that renews the session, the idle and lifetime clocks, the cross-tab broadcast, and every way a session ends. `src/modules/account/module.ts` hands it to the shell as the single `session` credential. Who the visitor *is* (`viewer`, abilities, `isAuth`) stays in `src/infrastructure/session.ts`.

## Key elements
- **`useCredentialStore`**: the Pinia store (id `credential`).
- **`accessToken`**: the access token, held in memory only. The refresh token is an HttpOnly cookie that scripts never see.
- **`mode`**: `jwt` or `cookie`, read from `GET /config`. `undefined` until loaded, and treated as `jwt` until then.
- **`lifetimes`, `rememberDays()`**: session lifetimes from the config. `rememberDays()` is the longest "remember me" tier in days, rounded up.
- **`cookieSession`**: the client's own record that a `cookie`-mode session was granted.
- **`hasSession`**: computed, true if either an access token or the cookie flag is present.
- **`sessionEpoch`**: bumped by `clearSession`. Refreshes or viewer reads that began before a clear compare their captured epoch and drop stale results. This stops a late answer from signing the visitor back in.
- **`idle`, `lifetimeEndsAt`**: the staff idle clock (`timeoutMs`, `endsAt`) and the lifetime-cap end time. Both are in client-clock epoch ms and `undefined` for customers.
- **`idleSignal`**: a counter bumped when the session ends for inactivity (a `SESSION_IDLE` answer, or the local clock running out first).
- **`setAccessToken(token, remember)`**: stores the token and applies the remember choice.
- **`startCookieSession(remember)`**: the `cookie`-mode counterpart.
- **`adoptSession(response, remember)`**: the single entry point for login-shaped responses (login, 2FA, re-proof, password change). It picks the path by mode and, when `remember` is defined, posts `{ type: 'login' }` on the broadcast channel.
- **`loadSessionMode()`**: reads the session config through `loadConfig()`. A failed read is retried on the next call, and the promise always resolves.
- **`reloadAbilities()`**: re-reads `GET /account` passively, single-flight, after a 403, without touching the viewer. It fails quietly and keeps the existing rules.
- **Module helpers**:
  - `sessionChannel`: a `BroadcastChannel('session')`, or `undefined` where unsupported.
  - `isDefinitiveAuthFailure`: true only for 401 or 403 from the refresh call, in either a raw axios error or the API envelope shape.
  - `applyRememberChoice`: writes or deletes the `rememberMe` marker cookie.
  - `SERVER_STAMP_INTERVAL_MS`: 60 s, matching the backend's activity-stamp write interval.

## Relationships
- Imports `getAccount`, `refreshToken`, `logout`, `logoutAll` and `touchSession` from `@api`. Also uses `loadConfig`, `clearEtags`, `asPassive`, `isObjectRecord` and `BROWSER_STORAGE_NAME` from `infrastructure`.
- Reads `useSessionStore()` from `src/infrastructure/session.ts` for the viewer. `reloadAbilities` skips the read when there is no viewer.
- `src/modules/account/module.ts` registers this store as the shell's `session` credential. `src/modules/account/index.ts` is in the same module.
- `src/modules/account/components/IdleSessionDialog.vue` reacts to `idleSignal` with a toast and a redirect.
- The sibling stores (`auth`, `reauth`, `two-factor`, `profile`, `deletion-restore`) and `session-refresh.ts` are in the dependency graph. Only the login-shaped flows, which go through `adoptSession`, are evident from the visible code. `AccountStorageRows.vue` is also a graph neighbor.
- The specs `auth-login-mfa`, `auth-login-restore`, `auth-session` and `idle-clock` cover this store's behavior.

## Notes
- The `isAuth` hint cookie is set by the backend with the same lifetime as the session cookie. This store only reads it (to decide whether a restore is worthwhile) and clears it on sign-out.
- `rememberMe` is the app's one JS-written cookie. Its `Secure` flag follows `location.protocol` rather than a build flag, because a `Secure` cookie is dropped on plain HTTP and would break the dev server.
- `endsAt` is the receipt time plus the seconds the server reported as left, never the server timestamp compared against the browser clock.
- `sessionChannel` is `undefined` in environments without `BroadcastChannel`, and cross-tab sync then degrades quietly.
- A re-proof leaves `remember` undefined, so it keeps the existing marker and does not broadcast a login.
