---
source: src/modules/users/components/UserAccessDialog.vue
source_sha256: d6b006e7c3b89c87036b4ecbe886385f1ba29752699c85787fe9e09778e124cd
context_sha256: 80098251eddc82a42d665db51563fc92c34d04c4f2ae91f513e5a459a9c420cc
generated_at: 2026-12-14T11:11:49.346940+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/users/components/UserAccessDialog.vue

## Purpose
A role and active-status editor for an admin acting on a user's account (their own included). It offers a role select and an active toggle, followed by a confirm step. The confirm step names the target user and warns about deactivation, which logs the user out everywhere. That warning is stronger when the target is the signed-in admin. It is a plain `v-model` component. `useUserAccessDialog()` turns it into an awaitable request.

## Key elements
- **Props**: `target` (`UserAccessDialogTarget`) and `options` (`UserAccessDialogRequestOptions`). Both are `undefined` while the dialog is closed.
- **Model**: `v-model` boolean `isOpen`, required.
- **Emits**: `confirm` with a `UserAccessDialogResult`, and `cancel`.
- **State**: `selectedRole`, `selectedActive` and `step` (`'pick'` or `'confirm'`).
- **Seeding watcher**: When the dialog opens, it seeds role and active from `options.chosenRole`/`chosenActive`, falling back to the target's values. It starts on `confirm` if `options.skipPicker` is set, otherwise on `pick`. It does not run on mount.
- **Permission computeds**:
  - `canPickRole` requires `actions.assignRole` (default true) and at least one grantable role.
  - `canPickActive` uses `actions.deactivate` while the target is active and `actions.activate` while it is not.
- **Change computeds**: `roleChanged`, `activeChanged`, `hasChanges`, `isDeactivating` and `isSelf`. `isSelf` compares the target's id with the session viewer's id.
- **`summaryLines`**: One line per changed field, in a fixed order (role, then active state).
- **`goToConfirm`**: Moves to the confirm step, and does nothing if there are no changes.
- **`handleConfirm`**: Emits only the fields that differ from the loaded values. An empty role string becomes `null`; unchanged fields are `undefined`.
- **`handleCancel`**: Closes the dialog and emits `cancel`.
- **Template**: A `DialogShell` with `DIALOG_MAX_WIDTH.form`.
  - The pick step has the select, the switch, Cancel and Continue. Continue is disabled without changes.
  - The confirm step has the summary list, a self-deactivation warning alert, Back (hidden when `skipPicker` is set), Cancel and Confirm. Confirm is red (`error`) when deactivating.
  - `data-test` attributes are set on the elements for tests.

## Relationships
- `src/modules/users/composables/use-user-access-dialog.ts`: Supplies the target, options and result types. It wires `confirm` and `cancel` to the promise it returns to callers.
- `src/modules/users/composables/use-role-options.ts`: `useRoleOptions()` provides `grantableRoles()` and `roleOptions()` for the select.
- `src/modules/users/views/UserEdit.vue`: Opens the dialog with `skipPicker: true`, so only the confirm step runs on values already chosen in its form.
- `src/modules/users/views/UsersList.vue` and `src/modules/users/views/UserTarget.vue`: Open it with `skipPicker` unset. The list row action and the detail page's own action let the admin choose values here.
- Tests: `src/modules/users/tests/user-access-dialog.spec.ts`, `src/modules/users/tests/user-edit-view.spec.ts` and `src/modules/users/tests/user-target-view.spec.ts` exercise it directly or through the views.
- `src/modules/users/index.ts`: Not used in the file's code, so no interaction is visible from this file.

## Notes
- One instance is reused across rows, which is why re-seeding happens on open rather than on mount.
- Only changed fields are emitted. This avoids calling the role endpoint with the role the account already holds, which returns a 409 `USER_ROLE_ALREADY_ASSIGNED`.
- The active permissions are the ban key, not the edit key.
- The `skipPicker` flow starts on the confirm step with no Back button.
- The file also imports the session store (for the viewer id) and `DialogShell` (the dialog wrapper that supplies `titleId`).
