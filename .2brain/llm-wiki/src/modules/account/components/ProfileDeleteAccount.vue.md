---
source: src/modules/account/components/ProfileDeleteAccount.vue
generated_at: 2026-12-14T10:08:48.129925+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/account/components/ProfileDeleteAccount.vue

## Purpose
A self-contained card holding the profile page's "delete account" button. Clicking it asks for confirmation through the app's shared dialog, then requests account deletion from the profile store. The account is locked immediately and erased after a grace period. On success the local session is already gone, so the visitor is sent Home with a toast giving the erasure date. On failure the error is shown inline next to the button.

## Key elements
- **Named script block**: a separate `<script>` exporting `{ name: 'ProfileDeleteAccount' }`, because `<script setup>` cannot declare a component name. The name is used by devtools and `<KeepAlive>`.
- **`handleDeleteAccount`**: the click handler, wrapped in `singleFlight`. It opens `useDialogStore().confirm(...)` with `profile-page.confirm-delete-account` and `color: 'error'`. If the visitor declines, it does nothing. If they accept, it clears any previous error and calls `requestAccountDelete()`, then `leaveWithNotice`, with failures going to `reportDeleteError`.
- **`leaveWithNotice(schedule?)`**: pushes the `Home` route via `routerLinkI18n`, then calls `addMessage` with `profile-page.deletion-scheduled`. The date comes from `formatDeadline(schedule?.purgeAt)`.
- **`useBlockingError()`**: supplies `deleteError`, `reportDeleteError` and `clearDeleteError`, the component's own blocked-state handling.
- **Template**: a `v-card` (`data-test="profile-delete-account"`) containing an error-coloured tonal block `v-btn` and an `InlineErrorAlert` (`data-test="profile-delete-account-error"`) bound to `deleteError`.

## Relationships
- **`src/modules/account/stores/profile.ts`**: provides `useAccountProfileStore().requestAccountDelete`, which locks the account, schedules erasure and ends the local session on success.
- **`src/modules/account/views/Profile.vue`**: the page this card belongs to. The file's own comments describe it as one of the cards in the bottom grid, alongside `ProfileSessions` and the contributed panels.
- **`src/modules/account/tests/delete-account-panel.spec.ts`** and **`src/modules/account/tests/confirm-once.spec.ts`**: the related specs in the dependency graph. The `data-test` attributes and the `singleFlight` confirm flow are the likely hooks for them.
- **`src/modules/account/index.ts`**: the account module entry. The component file shows no direct interaction with it.

## Notes
- Failures are deliberately shown inline rather than as a toast. The confirmation dialog has already closed by the time the request answers, so the error appears next to the triggering button (see `docs/understand/request-flow.md`).
- Success is the only case that uses a toast, and it is shown after the navigation to Home completes.
- `singleFlight` guards the handler against repeated triggers.
- The card wraps itself rather than sharing a card with other panels, which keeps the most destructive control visually separate.
- Other imports: `useDialogStore` (`@/ui/dialog.ts`), `singleFlight`, `useBlockingError` and `formatDeadline` (`@/infrastructure/utils/`), `routerLinkI18n` (`@/i18n/router-link.ts`), `useNotificationsStore` (`@guebbit/vue-toolkit`) and `InlineErrorAlert` (`@/ui/molecules/`).
