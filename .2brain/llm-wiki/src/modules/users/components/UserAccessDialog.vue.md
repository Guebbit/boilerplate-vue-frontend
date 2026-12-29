---
source: src/modules/users/components/UserAccessDialog.vue
source_sha256: d6b006e7c3b89c87036b4ecbe886385f1ba29752699c85787fe9e09778e124cd
context_sha256: 323492e5bf6ea28d34ba4c5c70c2bcb7957cd98350c6dbd250dfca2f81e29aa9
generated_at: 2026-12-29T06:10:01.744003+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/users/components/UserAccessDialog.vue

## Purpose
A dialog for an admin to change another user's (or their own) role and active status. It has a role select and an active switch. A confirm step follows, which names the target user and warns about deactivation, which logs the user out everywhere. The same component serves two entry points. The users list and the detail page open it with the picker step. `UserEdit.vue` has already collected the values in its own form, so it opens the dialog with `options.skipPicker: true` to show only the confirm step.

## Key elements
- **Props**: `target` (`UserAccessDialogTarget`) and `options` (`UserAccessDialogRequestOptions`). Both are `undefined` while the dialog is closed.
- **`v-model`** (`isOpen`, required boolean): open state, via `defineModel`.
- **Emits**: `confirm` (carries a `UserAccessDialogResult`) and `cancel`.
- **`step`**: `'pick'` or `'confirm'`. A `watch` on `isOpen` re-seeds `selectedRole`, `selectedActive` and `step` each time the dialog opens. It seeds from `options.chosenRole` / `chosenActive`, then falls back to the target's values.
- **`canPickRole`**: the target's `actions.assignRole` is allowed (default `true`) and `grantableRoles()` is non-empty.
- **`canPickActive`**: uses `actions.deactivate` while the target is active and `actions.activate` while it is not.
- **`roleChanged` / `activeChanged` / `hasChanges`**: compare the on-screen values with the target's loaded values. "Continue" is disabled without changes.
- **`isDeactivating`**: the active flag changed and is now false. It turns the confirm button red (`error`).
- **`isSelf`**: the target id matches `session.viewer?.id`. Together with `isDeactivating` it shows a self-deactivation warning alert.
- **`summaryLines`**: one i18n line per changed field, in a fixed order (role, then active state).
- **`goToConfirm`, `handleConfirm`, `handleCancel`**: step transition, emit of the result, and close with a cancel emit.
- **Template**: a `DialogShell` with `DIALOG_MAX_WIDTH.form`, `data-test="user-access-dialog"`, and a `v-card` rendered only when `target` is set. The picker uses `v-select` and `v-switch`. The back button appears only when `skipPicker` is not set.

## Relationships
- `composables/use-role-options.ts`: supplies `grantableRoles()` and `roleOptions(target.role)` for the select.
- `composables/use-user-access-dialog.ts`: defines the `UserAccessDialogTarget`, `UserAccessDialogRequestOptions` and `UserAccessDialogResult` types. Its `useUserAccessDialog()` turns this `v-model` component into an awaitable request by wiring `confirm` and `cancel` to a promise.
- `views/UsersList.vue`, `views/UserTarget.vue`, `views/UserEdit.vue`: the callers. `UserEdit.vue` uses `skipPicker`.
- `index.ts`: the users module entry point, listed as a graph neighbor.
- Tests: `tests/user-access-dialog.spec.ts` covers the dialog directly. The `user-edit-view`, `user-target-view` and `users-list-view` specs cover the views that use it.
- Uses `DialogShell` and `DIALOG_MAX_WIDTH` from `@/ui/organisms`, and `useSessionStore` from `@/infrastructure/session.ts`.

## Notes
- `handleConfirm` emits only the fields that differ from the loaded values. This avoids calling the role endpoint with the role the account already holds, which would return a 409 `USER_ROLE_ALREADY_ASSIGNED`.
- The select's empty-string "none" option is converted to `null` in the emitted `role`. An unchanged field is emitted as `undefined`.
- The `watch` fires only when the dialog opens, not on mount. One instance is reused across every list row.
- `canPickActive` depends on the ban-related actions (`activate`/`deactivate`), not on the edit permission.
- `goToConfirm` has an explicit no-change guard, which covers a keyboard submit that bypasses the disabled button.
