---
source: src/modules/account/session-refresh.ts
source_sha256: 96cb3d885f14a2dc0d97de8b4f275d9f968b64f1300df8d04552123d108a35b3
context_sha256: 91a71da409d31069b6c200be3a660bb8aff38c9bc93cf840c3ab765409c27f9f
generated_at: 2026-12-14T10:13:53.708556+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/account/session-refresh.ts

## Purpose
Implements the account module's answer to a 401 response (the module doc calls it `SessionCredential.onUnauthorized`). On a 401 outside the no-refresh auth endpoints, it renews the token once and replays the original request once. When the session has ended, it replays the request once as a guest, without the dead `Authorization` header. This keeps public pages from showing an error to someone who is now just a guest, since the backend rejects a bad bearer even on public routes. The file only decides *when* to refresh and what to do with the result. The refresh itself lives in the credential store.

## Key elements
- **`onUnauthorized(error, body)`** (exported): the interceptor handler. In order:
  1. If it is a 401, the store has a session, and `hasAskerLeft(request)` is true, reject immediately.
  2. If the 401 body carries `SESSION_IDLE`, call `credential.signalIdle()` and replay as a guest.
  3. If it is a 401, the request is not already `_refreshed`, and the route is not a no-refresh route:
     - In `cookie` mode, call `endCookieSession`.
     - If the request's sent `Authorization` differs from the current `Bearer <accessToken>` (a late 401), replay with `_refreshed: true` when a session exists. Otherwise replay as a guest.
     - Otherwise call `credential.refreshToken()`:
       - No token and no session: replay as a guest.
       - No token, or no original request, or the asker left: reject.
       - Otherwise replay with `_refreshed: true`.
  4. If it is a 403 while `useSessionStore().isAuth`, and the request is not `GET /account`, fire `credential.reloadAbilities()` without awaiting it. Then reject.
  5. All other cases reject via `onResponseReject`.
- **`NO_REFRESH_ROUTES` / `shouldSkipRefresh(url, method)`**: routes from `ROUTES` flagged `noRefresh` (`x-no-refresh` in the contract), matched on method and path pattern.
- **`isAccountRead`**: detects `GET /account`, which is excluded from the 403 abilities reload to avoid a loop.
- **`isIdleRefusal`**: a 401 whose first API error code is `ERROR_CODES.SESSION_IDLE`.
- **`replayAsGuest`**: copies the headers, deletes `Authorization`, and re-sends with `_refreshed: true` through `instance.request`. It rejects instead if there is no request, it was already `_refreshed`, or it carried no `Authorization`.
- **`endCookieSession`**: in cookie mode, calls `credential.signalExpired()` if a session exists, then rejects.

## Relationships
- **`src/modules/account/stores/credential.ts`**: `useCredentialStore()` supplies `hasSession`, `mode`, `accessToken`, `refreshToken()`, `signalIdle()`, `signalExpired()` and `reloadAbilities()`. The store owns the single-flight, epoch-guarded refresh, ends the session on a definitive 401/403 from the refresh endpoint, and shows the "expired" and "idle" notices. This file only calls into it.
- **`src/modules/account/module.ts`**: not referenced in this file's code. The wiring of `onUnauthorized` into the account module is not visible here.
- **Infrastructure imports**: `instance` (HTTP client, used for replays), `onResponseReject` and `hasAskerLeft` (interceptors), `getFirstApiError` (envelope), `toPathname` (url), `useSessionStore` (`isAuth`), plus `ROUTES` and `ERROR_CODES` from `@api`.

## Notes
- `_refreshed` is the loop guard against repeated refresh or replay. It deliberately does not block step-up, which has its own `_steppedUp` guard. A request can therefore be refreshed once and stepped up once.
- A request that sent no token still triggers a refresh, which rescues calls made before session restore finished.
- A refresh that fails in passing (network, 5xx) keeps the session and does not replay. A refresh that ends the session (definitive 401/403) causes a guest replay.
- The `hasSession && hasAskerLeft` check comes first so the idle, refresh and replay branches never act on the next person's session. A guest replay for a session that has already ended is left alone.
- In `cookie` mode there is no refresh (`POST /account/refresh` is a 404), so a 401 ends the session at once with no replay.
