---
source: src/modules/account/components/ProfileSessions.vue
source_sha256: 246f628dcc55245be6b988ba586287fbb0fa2e80fd2acf30917f45f68123a5f5
context_sha256: 9e9e9d5d184e0016e4a56c669039040dbb0769b563155a548c310a5e4a5e86ff
generated_at: 2026-12-14T10:09:53.025935+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/account/components/ProfileSessions.vue

## Purpose
Device-sessions panel for the account profile. It lists the visitor's live sign-ins as sessions, lets them revoke each one individually, and offers a "logout everywhere" button. Revoking the current session is allowed (the API treats it as a logout), so the component navigates away afterwards.

## Key elements
- **Named `<script>` block**: sets `name: 'ProfileSessions'` for devtools and `<KeepAlive>`, because `<script setup>` cannot declare a name.
- **`handleRevoke(sessionId, current)`**: sets `revokingId`, clears any earlier error, and calls `revokeSession(sessionId, { current })`. On success it toasts `profile-page.sessions-revoked` via `addMessage`. If the revoked session was the current one, it pushes the `Logout` route. Failures go to `reportSessionsActionError`. `revokingId` is reset in `finally`.
- **`handleLogoutEverywhere`**: wrapped in `singleFlight`. It opens a confirm dialog (`useDialogStore().confirm`, color `error`). If accepted, it clears the error, calls `logoutEverywhere()`, then pushes the `Home` route. Failures are reported through the shared error. There is no success toast.
- **`revokingId`**: a ref holding the id of the row being revoked. It drives the `loading` state of that row's button only. The store's page-wide `loading` flag is deliberately not used, since it put every button into a loading state whenever anything on the page fetched.
- **`useBlockingError()`**: one shared instance (`message`, `report`, `clear`) for both row revokes and logout-everywhere. It is rendered by `InlineErrorAlert` above the list.
- **`onMounted(fetchSessions)`**: loads the list. This load is ambient, so it does not use the blocking alert.
- **`actionSize`**: from `useTouchFriendlySize`. The revoke button is compact from `sm` up and 44 px below that.
- **Template**:
  - Each session row shows the device (if present), the id, and a "current" chip.
  - It shows started, last-used (only if `lastUsedAt` is set) and expiry dates, formatted with `formatDateTime`.
  - The revoke button's aria-label differs for the current session and for named sessions.
  - The logout-everywhere button is always shown, even when the list is empty.
  - `data-test` hooks: `profile-sessions`, `sessions-action-error`, `sessions-list`, `session-item`, `session-device`, `session-current`, `session-started`, `session-last-used`, `session-revoke`, `sessions-logout-everywhere`.

## Relationships
- **`src/modules/account/stores/sessions.ts`** (`useAccountSessionsStore`): supplies `sessions` (via `storeToRefs`), `fetchSessions` and `revokeSession`.
- **`src/modules/account/stores/auth.ts`** (`useAccountAuthStore`): supplies `logoutEverywhere`.
- **`src/modules/account/views/Profile.vue`**: the profile view in the same module, listed as a graph neighbor of this component.
- **`src/modules/account/tests/confirm-once.spec.ts`** and **`src/modules/account/tests/profile-sessions-last-used.spec.ts`**: tests covering this component. By their names, they cover the single-flight confirmation and the last-used row.
- **`src/modules/account/index.ts`** and **`src/infrastructure/utils/logger.ts`**: listed as graph neighbors, but this file shows no direct use of either.
- **Shared helpers**:
  - `useBlockingError`
  - `formatDateTime`
  - `singleFlight`
  - `routerLinkI18n`
  - `useDialogStore`
  - `useTouchFriendlySize`
  - `InlineErrorAlert`
  - `useNotificationsStore` from `@guebbit/vue-toolkit`

## Notes
- The error-handling split follows the same pattern as the products module's list component: write actions share one blocking alert above the list, and the list's own load stays ambient. See `docs/understand/request-flow.md`.
- `singleFlight` guards logout-everywhere against repeated clicks, so only one confirmation dialog is open at a time.
- The template comment explains why `lines="false"` is set on `v-list`: it lifts Vuetify's one-line subtitle clamp so the dates can show in full.
