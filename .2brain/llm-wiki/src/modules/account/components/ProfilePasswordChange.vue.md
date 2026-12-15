---
source: src/modules/account/components/ProfilePasswordChange.vue
source_sha256: 6a30914478249ed7bfae2c13f4cfaa585002c3125647888100410994c97bd7f4
context_sha256: febec95d61d0095ccc83f373eb3bf38b9ab860fb7cea9254a755f41c3a670869
generated_at: 2026-12-14T10:09:23.166761+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/account/components/ProfilePasswordChange.vue

## Purpose
A collapsible "change password" form for the profile page. It proves identity with the current password (no email round-trip, unlike the reset flow) and sits behind a toggle button so the profile page doesn't open with three forms visible at once.

## Key elements
- **`<script>` block with `name: 'ProfilePasswordChange'`**: gives the SFC a stable name for devtools and `<KeepAlive>`, which `<script setup>` cannot declare itself.
- **`useStructureFormValidation(...)`** (from `@guebbit/vue-toolkit`): provides the form state (`currentPassword`, `password`, `passwordConfirm`), errors, `handleSubmit`, `applyServerErrors` and `resetForm`.
  - The zod schema requires a non-empty current password and confirmation, and validates the new password with `usersPasswordSchema` from `@/modules/users`.
  - A `superRefine` adds a `passwordConfirm` issue when it differs from `password`.
  - Messages are i18n-lazy, and `revalidateOn: locale` revalidates when the locale changes.
  - On invalid submit it toasts `generic.fix-errors`.
- **`showChangePassword`**: toggles the form (`v-expand-transition` and `v-show`). The toggle button sets `aria-expanded` and `aria-controls` (the id comes from `useId`).
- **`submitPasswordChange`**: wraps `handlePasswordSubmit`. It clears the blocking error, records the current `session.viewer?.id`, then calls `changePassword(currentPassword, password, passwordConfirm)`.
  - On success it toasts, calls `closeForm()`, and fires a best-effort `fetchSessions()`. Any failure of that refresh is swallowed.
  - On failure it calls `applyServerErrors`, falling back to `reportPasswordChangeError` for unmapped errors.
  - Both outcomes are ignored if the viewer has changed since submit.
- **`closeForm`**: resets the form, clears the blocking error, moves focus to the toggle button if focus was inside the form, and collapses it. It is also registered through `useResetOnViewerChange`, so the form closes when the signed-in person changes.
- **`useBlockingError`**: holds `passwordChangeError`, which is shown in an `InlineErrorAlert` inside the form instead of as a toast.
- **Breach check**: `usePasswordBreachCheck` is driven by a watcher on the new-password field. It shows a `v-alert` warning (`password-breach-warning`) when `passwordBreached` is true.
- **Template `data-test` hooks**: `toggle-change-password`, `current-password`, `new-password`, `new-password-confirm`, `submit-password-change`, `password-change-error`.

## Relationships
- **`src/modules/account/stores/profile.ts`**: `useAccountProfileStore().changePassword` performs the change.
- **`src/modules/account/stores/sessions.ts`**: `useAccountSessionsStore().fetchSessions` refetches device sessions after success, because a live password change revokes every other session server-side.
- **`src/modules/account/components/PasswordStrengthMeter.vue`**: rendered under the new-password field and given the new-password value from the form.
- **`src/modules/account/composables/use-password-breach-check.ts`**: supplies `breached` and `check` for the advisory warning.
- **`src/modules/account/views/Profile.vue`**: the host page. The component is mounted there, and Profile can stay mounted across viewers, which is why the form resets on viewer change.
- **`src/modules/account/tests/password-breach-hint.spec.ts`** and **`src/modules/account/tests/password-change-sessions-refresh.spec.ts`**: cover the breach hint and the sessions refresh after a change.
- **`src/modules/account/index.ts`**: part of the account module's graph neighborhood.
- **`src/infrastructure/utils/logger.ts`**: listed as a graph neighbor, but the file's own code doesn't use it.
- **Other imports (not listed neighbors)**:
  - `useBlockingError`, `useResetOnViewerChange`, `useSessionStore`
  - `InlineErrorAlert`
  - `fieldErrorProps`
  - `useNotificationsStore`

## Notes
- The breach check is **advisory only** and never blocks submit. Password rules are enforced again server-side.
- A wrong current password comes back from the API as a validation error. Mapped errors appear on the fields, and unmapped ones block the form in place rather than toasting.
- The viewer-id comparison guards against a late response from a previous user marking the next user's form, or toasting them.
- Field errors are only shown while `showPasswordErrors` is true, and are passed through `fieldErrorProps`.
- The `watch` on the password field fires on every keystroke. Debouncing happens inside the composable.
