---
source: src/modules/account/session-refresh.ts
source_sha256: 7da6689f317d9eafd9b781047cafe22d02caf6f712e56372d11f6c9544889687
context_sha256: 91a71da409d31069b6c200be3a660bb8aff38c9bc93cf840c3ab765409c27f9f
generated_at: 2026-12-24T23:32:36.463106+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/account/session-refresh.ts

## Purpose
Implements the account module's answer to an HTTP 401 (the `onUnauthorized` hook of the session credential). On a 401 outside the no-refresh auth endpoints, it renews the token once and replays the original request once. When the session has ended, it replays the request once without the dead token, so a public page doesn't show an error to someone who is now a guest. The refresh itself lives in the credential store. This file only decides when to refresh and what to do with the result.

## Key elements
- **`onUnauthorized(error, body)`** (exported): the interceptor handler. It runs these steps in order:
  1. If the asker has left (`hasAskerLeft`) and a session exists, it rejects immediately.
  2. On a `SESSION_IDLE` 401, it calls `credential.signalIdle()` and replays as a guest.
  3. On any other 401, unless the request was already `_refreshed` or matches a no-refresh route:
     - In `cookie` mode, it ends the session via `endCookieSession`.
     - If the request was sent under a stale or missing token that differs from the current one, it replays once with `_refreshed: true`. The replay goes out as a guest if the session has since ended.
     - Otherwise it awaits `credential.refreshToken()`. With no token and no session, it replays as a guest. With no token, no original request, or a departed asker, it rejects. Otherwise it replays the request with the new token.
  4. On a 403 while `useSessionStore().isAuth`, it fires `credential.reloadAbilities()` (fire-and-forget) unless the failed request was `GET /account`. It then rejects.
  5. Every remaining path ends in `onResponseReject(error)`.
- **`NO_REFRESH_ROUTES` / `shouldSkipRefresh(url, method)`**: routes from `ROUTES` flagged `noRefresh` (contract `x-no-refresh`). A 401 on them is a real credential failure, so it is not refreshed.
- **`isAccountRead`**: detects `GET /account`, the read that carries abilities.
- **`isIdleRefusal`**: true for a 401 whose first API error code is `ERROR_CODES.SESSION_IDLE`.
- **`replayAsGuest`**: copies the request config, deletes the `Authorization` header and sets `_refreshed: true`. It re-sends through `instance.request`. If the request is missing, already refreshed, or carried no `Authorization`, it rejects instead.
- **`endCookieSession`**: in `cookie` mode, calls `signalExpired()` if the store has a session, then rejects.

## Relationships
- **`src/modules/account/stores/credential.ts`**: the main dependency, used through `useCredentialStore()`:
  - `hasSession`, `mode` and `accessToken` are read.
  - `refreshToken()`, `signalIdle()`, `signalExpired()` and `reloadAbilities()` are called.
  - The store owns the single-flight, epoch-guarded refresh and the "session expired/ended" notices.
- **`src/modules/account/module.ts`**: not imported here. By the file's own doc, `onUnauthorized` is the account's 401 hook, so the module presumably registers it. That wiring is not visible in this file.
- **Infrastructure**: replays go through `instance` (HTTP client). Rejections go through `onResponseReject`, and `hasAskerLeft` comes from the same interceptors module. `getFirstApiError` reads error codes, `toPathname` normalizes URLs, and `useSessionStore().isAuth` gates the 403 handling. `ROUTES` and `ERROR_CODES` come from `@api`.

## Notes
- `_refreshed` is the loop guard. It prevents a second refresh or replay, but it does not block the separate `_steppedUp` step-up flow, so a request can be refreshed once and stepped up once.
- A refresh that fails in passing (network or 5xx) keeps the session, so the request is not replayed. A definitive 401/403 from the refresh endpoint ends the session, and the request is replayed as a guest.
- In `cookie` mode there is no refresh (`POST /account/refresh` is a 404), and 401s are never replayed.
- The guest replay exists because the backend rejects a bad bearer even on public pages (RFC 6750 §3.1).
- The `hasSession` condition on the first check keeps a guest replay of an already-ended session from being treated as the next person's request.
