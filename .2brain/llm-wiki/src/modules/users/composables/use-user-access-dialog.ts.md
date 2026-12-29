---
source: src/modules/users/composables/use-user-access-dialog.ts
source_sha256: cb25cd6fc7edc06eeae11f6e1e12f216ced9ef1990b35211f7da439c3361eafb
context_sha256: 4d09e8a973c98be1e35ffe953c639403ac9edf3519f53f1647261a43f7d8cae5
generated_at: 2026-12-29T06:10:16.391586+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/users/composables/use-user-access-dialog.ts

## Purpose
A promise wrapper around `UserAccessDialog.vue`. A caller can `await` the admin's decision with `request(...).then((result) => ...)`, the same way it awaits `useDialogStore().confirm()`. It doesn't need its own open flag or resolver. The dialog stays a plain `v-model` component, and this composable holds the logic that `UsersList.vue`, `UserTarget.vue` and `UserEdit.vue` would otherwise each reimplement.

## Key elements
- **`useUserAccessDialog()`** creates one dialog instance's state. It returns `isOpen`, `target`, `options`, `request`, `confirm` and `cancel`.
- **`isOpen`** is a ref for whether the dialog is shown.
- **`target`** is a ref holding the `UserAccessDialogTarget`, and is `undefined` while closed.
- **`options`** is a ref holding the `UserAccessDialogRequestOptions`, and is `undefined` while closed.
- **`request(target, options = {})`** stores the target and options, opens the dialog, and returns a `Promise<UserAccessDialogResult | undefined>`. The promise resolves with the changed fields on confirm and with `undefined` on cancel. It never rejects.
- **`confirm(result)`** closes the dialog and resolves the pending promise with `result`.
- **`cancel()`** closes the dialog and resolves the pending promise with `undefined`.
- **`UserAccessDialogTarget`** is the user the dialog acts on:
  - `id` and `name`.
  - The server-loaded `role` and `active`, which are the baseline the dialog compares the admin's choice against.
  - An optional `actions: UserActions` field that says what the signed-in admin may do. The role picker needs `assignRole`, and the status toggle needs the `activate` or `deactivate` flag. If `actions` is absent, the dialog reads it as "everything".
- **`UserAccessDialogRequestOptions`** has `skipPicker`, `chosenRole` and `chosenActive`. `UserEdit.vue` uses them, because its own form already collected the role and active state. The dialog then only runs its confirm step.
- **`UserAccessDialogResult`** has `role?: string | null` and `active?: boolean`. Each field is present only if it differs from the target's loaded value. A `role` of `null` removes the staff role (the dialog's "none" option).

## Relationships
- **`components/UserAccessDialog.vue`**: The composable's `isOpen`, `target` and `options` are bound onto it, and its `confirm` and `cancel` are wired to the dialog's events.
- **`views/UsersList.vue`, `views/UserTarget.vue`, `views/UserEdit.vue`**: These are the three call sites the composable exists for. `UserEdit.vue` uses the skip-picker options.
- **`tests/user-access-dialog.spec.ts`** and **`index.ts`**: They are graph neighbors of this file. The file's content doesn't show how they use it.
- The result is meant to be consumed by the store's `applyAccessChange`. That function turns a role change into the `assign-role` / `revoke-role` call, and an active change into an activate or deactivate call.

## Notes
- Escape or a click outside the dialog closes it through `v-model` without emitting `cancel`. A `watch` on `isOpen` handles this by settling the promise with `undefined`, so a closed dialog counts as a "no".
- `settleAndClose` sets `settle` back to `undefined` after resolving. When `confirm` or `cancel` sets `isOpen` to false, the watcher fires with nothing left to settle.
- Only one pending request is tracked per instance. Calling `request()` again before the first settles overwrites `settle`, so the earlier promise is never resolved.
