---
source: src/modules/account/components/ProfileSessions.vue
source_sha256: cab6e90ada3a8a7952ab7287395525fb13d1f16986b893b0a7276f405ca67935
context_sha256: ee51b6c8f05ce58233216964af05c710c11f651af51032599e7ac23f75528cc0
generated_at: 2026-12-29T05:56:37.045566+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/account/components/ProfileSessions.vue

## Purpose
The devices panel on the profile page. It lists the visitor's live sign-ins as sessions, flags the current one, and lets each be revoked individually. It also has a "log out everywhere" button for when a credential leaks.

## Key elements
- **`export default { name: 'ProfileSessions' }`**: a separate plain `<script>` block that gives the SFC a stable name for devtools and `<KeepAlive>`. `<script setup>` can't declare one.
- **`sessions`**: reactive list from the sessions store. The template renders one `v-list-item` per session. It shows device (if any), id, a "current" chip, and started, last-used (if any) and expires dates via `formatDateTime`.
- **`revokingId`**: a ref holding the session being revoked. It is tracked per row instead of using the store's page-wide `loading`, so only the pressed row shows a spinner. The other rows' revoke buttons are disabled while one revoke is in flight.
- **`handleRevoke(sessionId, current)`**: wrapped in `singleFlight`, so a press made while a revoke is in flight is dropped. It does the following:
  - It clears any previous error and calls `revokeSession(sessionId, { current })`.
  - If the session was the current one, it navigates to the `Logout` route.
  - It then toasts `profile-page.sessions-revoked`.
  - A failure goes to `reportSessionsActionError`.
  - `revokingId` is reset in `finally`.
- **`handleLogoutEverywhere`**: also wrapped in `singleFlight`.
  - It opens a confirm dialog via `useDialogStore().confirm` (error colour) and does nothing if declined.
  - It then calls `logoutEverywhere()`.
  - On success it pushes to `Home`, but only if `route.name` is unchanged from when the user pressed.
  - On failure it calls `offerToFinishSignOut(router, true)` without awaiting it.
  - `isSigningOutEverywhere` drives the button's loading state.
- **`useBlockingError()`**: supplies `sessionsActionError`, `reportSessionsActionError` and `clearSessionsActionError`. A failed revoke is shown in an `InlineErrorAlert` above the list.
- **`onMounted(fetchSessions)`**: loads the list on mount. Its errors are ambient, not shown in the inline alert.
- **`useTouchFriendlySize()`**: sets the revoke button size, compact from `sm` up and 44 px below that.
- **`data-test` hooks**: `profile-sessions`, `sessions-action-error`, `sessions-list`, `session-item`, `session-device`, `session-current`, `session-started`, `session-last-used`, `session-revoke` and `sessions-logout-everywhere`.

## Relationships
- **`stores/sessions.ts`** (`useAccountSessionsStore`): provides `sessions`, `fetchSessions` and `revokeSession`.
- **`stores/auth.ts`** (`useAccountAuthStore`): provides `logoutEverywhere`.
- **`unfinished-sign-out.ts`**: `offerToFinishSignOut` is the fallback when logout everywhere fails.
- **`views/Profile.vue`**: the profile view that hosts this panel.
- **`index.ts`**: the account module entry. This file doesn't import it.
- **Tests**: `confirm-once.spec.ts`, `profile-sessions-everywhere.spec.ts`, `profile-sessions-last-used.spec.ts` and `profile-sessions-revoke-own.spec.ts` cover its behaviour, probably through the `data-test` selectors.
- **Shared infrastructure**:
  - `useBlockingError`, `formatDateTime` and `singleFlight`
  - `routerLinkI18n`
  - `useDialogStore`
  - `useTouchFriendlySize`
  - `InlineErrorAlert`
  - `useNotificationsStore` from `@guebbit/vue-toolkit` (used for toasts)

## Notes
- Revoking the current session counts as a logout on the API side. The page navigates to `Logout` afterwards, and the success toast is added after that navigation.
- Error handling is split by action:
  - A failed revoke is blocking and shown inline above the list.
  - A failed logout everywhere opens the unfinished sign-out flow.
  - A failed list load is ambient.
- After a successful logout everywhere, the `Home` redirect is skipped if the visitor has already navigated elsewhere. There is no success toast, because the session ends and the page leaves.
- The `eslint-disable` on the un-awaited `offerToFinishSignOut` call relies on that function never rejecting.
- The file's header comments point to `docs/understand/request-flow.md` for the request-flow background.
