---
source: src/modules/account/stores/credential.ts
source_sha256: eee6b10d2a2b551d35b8d1eaeb9fc9ed6ecd40f4b8440838b3e30a285661432b
context_sha256: 7efa91356cc777765968caf5039e30743db39ff9bdcf53e06cf3ca9ca5aad476
generated_at: 2026-12-29T05:59:03.234624+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/account/stores/credential.ts

## Purpose
Pinia store (`credential`) that holds what *proves* a session: an in-memory access token in `jwt` mode, or a client-side flag over the HttpOnly cookie in `cookie` mode. It also owns the session's refresh, idle and lifetime clocks, the cross-tab broadcast, and the ways a session ends. `account/module.ts` hands it to the shell as the single `session` credential (`registerSessionCredential`). Who the visitor *is* (`viewer`, abilities, `isAuth`) stays in `infrastructure/session.ts`.

## Key elements
- `useCredentialStore` – the exported Pinia store (setup syntax).
- `accessToken` – in-memory access token. The refresh token is an HttpOnly cookie that scripts never see.
- `mode` – `jwt` or `cookie`, read once from `GET /config` (`session`). It is `undefined` until loaded and is treated as `jwt` until then.
- `lifetimes` and `rememberDays()` – session-config lifetimes. `rememberDays()` returns the longest "remember me" tier in days, rounded up.
- `cookieSession` – flag recording that a `cookie`-mode session was granted.
- `hasSession` – computed: `accessToken` is set or `cookieSession` is true.
- `sessionEpoch` – bumped by `clearSession`. Refreshes and viewer reads started before a clear compare against it and drop their stale results, so a late answer can't sign the visitor back in.
- `idle` – staff idle clock: `{ timeoutMs, endsAt }`. `endsAt` is the receipt time plus the seconds the server reported, on the client's clock.
- `lifetimeEndsAt` – when the staff lifetime cap ends the session. Activity can't move it.
- `idleSignal` – counter bumped when the session ends for inactivity, either from a `SESSION_IDLE` answer or the local clock running out. `IdleSessionDialog.vue` reacts to it.
- `setAccessToken(token, remember)` – stores the token and applies the remember choice.
- `startCookieSession(remember)` – the `cookie`-mode counterpart.
- `adoptSession(response, remember)` – the single entry point for login-shaped responses (login, 2FA, re-proof, password change). It branches on mode. When `remember` is defined (a real sign-in), it posts `{ type: 'login' }` on the `session` BroadcastChannel so other tabs re-read who they are.
- `loadSessionMode()` – reads `loadConfig()` and fills `mode` and `lifetimes`. It always resolves, and a failed read is retried on the next call.
- Abilities re-read – a single-flight `GET /account` (`abilitiesInFlight`) after a 403. It's sent passive and fails quietly.
- Module-level helpers:
  - `sessionChannel` – a `BroadcastChannel('session')`, or `undefined` where the API is missing.
  - `isDefinitiveAuthFailure` – true only for a 401/403 from refresh. It handles both raw axios errors and the API envelope.
  - `applyRememberChoice` – writes or deletes the `rememberMe` cookie.
  - `SERVER_STAMP_INTERVAL_MS` – 60 s, mirroring the backend's activity-stamp write interval.
- Imports the API calls `getAccount`, `refreshToken`, `logout`, `logoutAll` and `touchSession`. The rest of the file, including `clearSession` and the refresh logic, is not covered here.

## Relationships
- `stores/auth.ts`, `stores/reauth.ts`, `stores/two-factor.ts`, `stores/deletion-restore.ts` and `stores/profile.ts` sit in the same module. Per the file's doc comment, login-shaped flows such as login, 2FA and re-proof go through `adoptSession`.
- `session-refresh.ts` and `components/IdleSessionDialog.vue` consume the refresh and idle machinery. The dialog reacts to `idleSignal`.
- `components/AccountStorageRows.vue` is related through the graph.
- `module.ts` and `index.ts` register and expose the store as the shell's `session` credential.
- `infrastructure/session.ts` holds the viewer and abilities, and the store reads it through `useSessionStore`.
- `infrastructure/config.ts` (`loadConfig`), `http/etag.ts`, `http/interceptors.ts`, `http/passive.ts`, `http/envelope.ts`, `analytics-consent.ts` and `@api` are imported dependencies.
- Specs exercising it: `auth-login-mfa`, `auth-login-restore`, `auth-session`, `idle-clock` and `account-storage-rows`.

## Notes
- In `cookie` mode the HttpOnly credential is invisible to script, so `cookieSession` is only the client's own record. The backend's `__Host-isAuth` hint cookie is what lets the restore guard decide whether to call `GET /account` after a reload.
- `rememberMe` is the only cookie this app writes from JS. `Secure` follows `location.protocol` so the dev server over HTTP still works. `remember === undefined` (a silent refresh or re-proof) leaves the existing marker alone.
- Until the config read lands the store acts as `jwt`, so an unreachable backend never invents a cookie session.
- Cross-tab sync silently degrades to nothing where `BroadcastChannel` is unavailable.
