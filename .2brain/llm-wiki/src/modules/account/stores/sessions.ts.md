---
source: src/modules/account/stores/sessions.ts
generated_at: 2026-12-14T10:16:00.573240+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/account/stores/sessions.ts

## Purpose
Pinia store (`account-sessions`, Composition API form) holding the visitor's device-session list: who else is signed in, plus ending one session at a time. The list is a plain `ref` rather than the toolkit's record structure, because a session has no detail page and is only ever read whole.

## Key elements
- **`useAccountSessionsStore`**: the only export, a `defineStore('account-sessions', ...)`.
- **`sessions`**: `ref<Session[]>`, one entry per refresh token, with the current one flagged.
- **`loading`**: the loading flag from `useStructureRestApi<Session, string>` (resource key `account-sessions`, shared `queryClient`).
- **`fetchSessions()`**: calls `apiListSessions()` through `fetchAny`. It writes `data.sessions` into `sessions` only if its request ticket is still valid, and resolves with the held sessions.
- **`revokeSession(sessionId, { current? })`**: calls `apiRevokeSession(sessionId)` through `fetchAny`, then reloads via `fetchSessions()`. If `current` is true, it skips the reload and resolves with `undefined`.
- **Viewer-change reset**: `useResetOnViewerChange` clears `sessions` and resets the tickets when the viewer changes.

## Relationships
- **`src/modules/account/components/ProfileSessions.vue`**: the only component this store is scoped to. It renders the list and offers the one-at-a-time end button.
- **`src/modules/account/components/ProfilePasswordChange.vue`**: listed as a graph neighbor. This file shows no direct interaction with it.
- **`src/modules/account/index.ts`**, **`src/modules/account/tests/sessions.spec.ts`** and **`src/modules/account/tests/confirm-once.spec.ts`**: graph neighbors. The file's content shows no interaction with any of them.
- **`@api`**: supplies `listSessions` and `revokeSession`.
- **Infrastructure helpers**: `queryClient`, `createRequestTickets` and `useResetOnViewerChange`.

## Notes
- **Stale reads**: `createRequestTickets` stops a slow older `fetchSessions` response from overwriting a newer one. A viewer change invalidates reads still in flight for the previous person.
- **Revoking your own session**: pass `{ current: true }`. The server has already cleared its cookies, so the follow-up list read would return a 401 and hide the sign-out the caller is about to see.
- **Ending every session**: the doc comment says this is `logoutEverywhere` in `stores/auth.ts`, which this store deliberately does not call.
- **`sessionId`**: a handle returned by `fetchSessions`, never a token value.
