---
source: src/modules/users/composables/use-user-access-dialog.ts
source_sha256: 39f6d08afcf8d95573bad8e1c0fa6747dd0d52bd37cdcb05b5de17d0835ce54d
context_sha256: 4d09e8a973c98be1e35ffe953c639403ac9edf3519f53f1647261a43f7d8cae5
generated_at: 2026-12-14T11:12:14.673813+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/users/composables/use-user-access-dialog.ts

## Purpose
A promise wrapper around `UserAccessDialog.vue`. A caller awaits the admin's decision with `request(...).then((result) => ...)`, the same way it awaits `useDialogStore().confirm()`. It does not have to wire its own open flag and resolver. The dialog stays a plain `v-model` component, and this composable holds the open state and the pending promise that three call sites would otherwise each reimplement.

## Key elements
- **`useUserAccessDialog()`**: Creates one dialog instance's state. It returns `isOpen`, `target`, `options`, `request`, `confirm` and `cancel`.
- **`isOpen`, `target`, `options`** (refs): Bind these onto `<UserAccessDialog>`. `target` and `options` are `undefined` while the dialog is closed.
- **`request(target, options = {})`**: Sets `target` and `options`, opens the dialog, and returns a `Promise<UserAccessDialogResult | undefined>`. The promise resolves with the changed fields on confirm, or `undefined` on cancel. It never rejects.
- **`confirm(result)` / `cancel()`**: Wire these to the dialog's own events. Both go through the internal `settleAndClose`, which sets `isOpen` to false and resolves the pending promise.
- **`UserAccessDialogTarget`**: The user the dialog acts on, with `id`, `name`, and optional loaded `role` and `active`. The optional `actions` (`UserActions`) holds what the admin may do to the account. The role picker needs `assignRole`, and the status toggle needs the `activate` or `deactivate` flag for the move. If `actions` is absent, the dialog treats it as "everything".
- **`UserAccessDialogRequestOptions`**: `skipPicker`, `chosenRole` and `chosenActive`. These are for `UserEdit.vue`, whose own form already collected the values, so the dialog only runs its confirm step.
- **`UserAccessDialogResult`**: `role` and `active`, each present only when it differs from the target's loaded value. `role: null` removes the staff role (the "none" option).

## Relationships
- **`src/modules/users/components/UserAccessDialog.vue`**: The component this composable drives. It receives `isOpen`, `target` and `options` and emits events wired to `confirm` and `cancel`.
- **`src/modules/users/views/UsersList.vue`, `src/modules/users/views/UserTarget.vue`, `src/modules/users/views/UserEdit.vue`**: The three call sites named in the file's docs. `UserEdit.vue` uses `skipPicker` with its own already-chosen role and active values.
- **`src/modules/users/index.ts`, `src/modules/users/tests/user-access-dialog.spec.ts`**: Related through the dependency graph. The file content shows no direct interaction with either.
- **Store `applyAccessChange`**: This is not a graph neighbor. The docs say it turns a `UserAccessDialogResult` into the `assign-role` / `revoke-role` call and an activate / deactivate call.

## Notes
- `settle` is a single closure variable per composable instance. Calling `request()` again while one is pending overwrites it, so the earlier promise is never settled. The file has no guard against this.
- `confirm` and `cancel` call `settle?.()` and then clear it. Calling either while no request is pending only sets `isOpen` to false.
- `target` and `options` are not cleared when the dialog closes, despite the "`undefined` while closed" doc comments. They keep their last values until the next `request()`.
