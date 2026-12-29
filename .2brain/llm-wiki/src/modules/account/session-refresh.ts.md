---
source: src/modules/account/session-refresh.ts
source_sha256: f9bc5134cfb5089903ddba247530755c1ffe84282cf8e33813175ad66df29ae9
context_sha256: 91a71da409d31069b6c200be3a660bb8aff38c9bc93cf840c3ab765409c27f9f
generated_at: 2026-12-29T05:58:38.974043+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/account/session-refresh.ts

## Purpose
Implements the account's `SessionCredential.onUnauthorized` handler. It receives every failure that step-up did not handle. On a 401 it renews the token and replays the original request once. On a 403 it also re-reads the account's rules (abilities). Anything it does not replay is rejected. It decides *when* to refresh and what to do with the result. The refresh itself belongs to the credential store.

## Key elements
- **`onUnauthorized(error, body)`** (exported) is the failure handler. In order, it:
  1. Rejects a 401 when the session has a token and `hasAskerLeft(originalRequest)` is true, because the asker is gone.
  2. On an idle refusal, calls `credential.signalIdle()` and replays as a guest.
  3. On a 401 that is not already `_refreshed` and not an excluded route:
     - In `cookie` mode, ends the session.
     - Otherwise handles a late 401 (see Notes).
     - Otherwise calls `credential.refreshToken()` and replays the request on success.
  4. On a 403 while `isAuth` is true, and unless the request was `GET /account`, fires `credential.reloadAbilities()`.
  5. Falls through to `onResponseReject(error)`.
- **`shouldSkipRefresh(url, method)`** checks the request against `NO_REFRESH_ROUTES` (contract operations marked `x-no-refresh`). A 401 on one of these is a real credential failure, not an expired token.
- **`isAccountRead(request)`** is true for `GET /account`. It stops a 403 on that read from triggering another read.
- **`isIdleRefusal(error, body)`** is true for a 401 whose first API error code is `ERROR_CODES.SESSION_IDLE`.
- **`replayAsGuest(error, originalRequest)`** copies the config, deletes the `Authorization` header, sets `_refreshed: true` and re-sends through `instance`. It rejects instead if there is no request, the request is already `_refreshed`, or it carried no `Authorization`.
- **`endCookieSession(error)`** calls `credential.signalExpired()` if a session exists, then rejects.

## Relationships
- **`./stores/credential.ts`** supplies `useCredentialStore()`. This file uses `hasSession`, `mode`, `accessToken`, `refreshToken()`, `signalIdle()`, `signalExpired()` and `reloadAbilities()`. The store owns single-flight refresh, the epoch guard and ending the session on a definitive refresh 401/403. It also owns the "session expired" and "ended for inactivity" notices.
- **`src/modules/account/module.ts`** is a graph neighbor. The file's header says this handler is the account's `SessionCredential.onUnauthorized`, but nothing in this file shows how the module wires it up.
- **HTTP infrastructure** supplies `instance` for replays, plus `onResponseReject`, `hasAskerLeft`, `getFirstApiError`, `toPathname` and the request config types. `useSessionStore().isAuth` gates the 403 re-read.

## Notes
- `_refreshed` is the loop guard. It stops a refresh or replay on a 401 from the refresh call itself or from an already-replayed request. It does not block step-up, which has its own `_steppedUp` guard. A request can be refreshed once and stepped up once.
- Late-401 check: if the `Authorization` header sent differs from `Bearer ${accessToken}` (or no header was sent but a token exists now), the token was already replaced or ended. The request is replayed with `_refreshed` set and no new refresh. If the session has ended, it is replayed as a guest. A tokenless request with no token set yet still joins the shared refresh.
- After `refreshToken()`:
  - No token and no session: replay as a guest.
  - No token but the session remains (for example a network error or 5xx): reject, with no replay.
  - A token but the asker has left: reject.
- Guest replays exist because the backend refuses a bad bearer even on public pages (RFC 6750 §3.1). Without the replay, a product page would show an error to a user who is now a guest.
- `reloadAbilities()` is called with `void` and a lint suppression. The code comment says it never rejects.
