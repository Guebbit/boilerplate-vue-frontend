---
source: src/modules/account/stores/sessions.ts
source_sha256: 391d173c6bb69722198d2f18f32ec694ec21337f902eb34700a41d4c60ebfac6
context_sha256: 4e47e30f92741e0f91ebb76443105346e679d429ede17bdf784395a8d7f0eb6b
generated_at: 2026-12-29T05:59:49.554809+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/account/stores/sessions.ts

## Purpose
Pinia store (`account-sessions`) holding the visitor's device-session list: who else is signed in, and a one-at-a-time "end this session" action. Sessions are kept in a plain ref rather than the toolkit's record structure, because a session has no detail page and the list is only ever read whole.

## Key elements
- **`useAccountSessionsStore`**: the exported Pinia store, written in Composition API form.
- **`sessions`**: ref of `Session[]`, one entry per refresh token, with the current one flagged.
- **`loading`**: loading flag from `useStructureRestApi` (`resourceKey: 'account-sessions'`, shared `queryClient`).
- **`fetchSessions()`**: calls `apiListSessions` through `fetchAny` and writes `data.sessions` into `sessions`. It resolves with the sessions held once the read answers. A request ticket guards the write, so a slow older response can't overwrite a newer one.
- **`revokeSession(sessionId, { current })`**: ends one session through `apiRevokeSession`, then reloads the list via `fetchSessions()`. The reload is skipped when `current` is true, and the action then resolves with nothing.
- **Reset hook**: `useResetOnViewerChange` clears `sessions` and calls `tickets.reset()`. This drops the previous person's data and invalidates any of their reads still in flight.

## Relationships
- **`ProfileSessions.vue`**: the only component this store is scoped to. It renders the list and triggers revocation.
- **`ProfilePasswordChange.vue`**: not referenced in this file. A password change is mentioned only as one way a session can already be ended elsewhere, which `revokeSession` tolerates.
- **`stores/auth.ts`**: not imported here. Its `logoutEverywhere` ends every session at once, which this store deliberately doesn't do.
- **`src/modules/account/index.ts`**: a graph neighbor. This file doesn't show how it uses the store.
- **`tests/sessions.spec.ts`** and **`tests/confirm-once.spec.ts`**: test neighbors. Their contents aren't visible here.
- **Shared infrastructure**:
  - `@api`: `listSessions`, `revokeSession`, `getSession`.
  - `@/infrastructure/query-client.ts`: the shared `queryClient`.
  - `request-ticket.ts`: `createRequestTickets`.
  - `use-reset-on-viewer-change.ts`: `useResetOnViewerChange`.
  - `already-done.ts`: `orAlreadyGone`.
  - `@guebbit/vue-toolkit`: `useStructureRestApi`.

## Notes
- The `sessionId` is a handle returned by `fetchSessions`, never a token value.
- Revoking the caller's own session (`current: true`) skips the reload. The server has already cleared its cookies, so the list read would return a 401 and hide the sign-out the caller is about to see.
- If `apiRevokeSession` fails, the error goes through `orAlreadyGone`, which receives a `getSession(sessionId)` callback. This handles a session already ended by another tab or a password change. The exact check lives in `already-done.ts`, which isn't shown here.
- `revokeSession`'s reload calls `fetchSessions`, so it also takes a request ticket.
