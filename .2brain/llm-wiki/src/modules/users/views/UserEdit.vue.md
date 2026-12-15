---
source: src/modules/users/views/UserEdit.vue
source_sha256: f78c31d498ae41ad1263d4c4f09f31875b97e7aa58bb11648e442b74c161b0d2
context_sha256: 315dea729d0230db221041ebd8bade3eafe7d8af1b6367191f5f6b686a0ae3f2
generated_at: 2026-12-14T11:17:45.624950+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/users/views/UserEdit.vue

## Purpose
Admin page for editing a single user: username, role, locale, phone, website and avatar. There is deliberately no email or password field, because credentials are changed only by their owner. Each control is enabled or hidden according to the server-supplied `actions` on the user record. Role changes and deactivation go through a confirmation dialog before anything is sent.

## Key elements
- **Component name block**: a plain `<script>` exports `name: 'UserEditPage'`, which gives devtools and `<KeepAlive>` a stable name.
- **`id` prop**: the optional route param identifying the user.
- **`UserEditForm` / `editSchema`**: the form model and its Zod schema. `username`, `phone` and `website` are picked from `usersSchema`. `role` and `locale` are plain optional strings. `imageUpload` uses `imageUploadSchema`, and an empty value means "leave the avatar as is".
- **`useStructureFormValidation`** (from `@guebbit/vue-toolkit`): supplies `form`, `formErrors`, `isDirty`, `isSubmitting`, `handleSubmit`, `applyServerErrors` and related helpers. It revalidates on locale change and shows a `generic.fix-errors` toast when the form is invalid.
- **`activateAutoHydrate`**: fills the form from `currentUser` and is wrapped in `holdWhileSubmitting`. `role` falls back to `''` so the later role-change comparison has a concrete baseline.
- **`rowActions`**: `currentUser.actions`. While the record is still loading it reads as nothing allowed.
- **`canEditRole`**: true when `assignRole` is allowed and `grantableRoles()` is non-empty.
- **`localeOptions`**: built from `supportedLanguages`.
- **Access dialog wiring**: `useUserAccessDialog()` provides `request` (a promise), `confirm`, `cancel` and the dialog's open state, target and options. Requests from this page pass `skipPicker: true`, so only the confirm step runs.
- **`useUserSummary`**: provides the hero title and description, plus the role and status chip labels.
- **`useBlockingError`**: holds the inline `submitError`, with `reportSubmitError`, `warnSubmit` and `clearSubmitError`. It is shown through `InlineErrorAlert`, not as a toast.
- **`useStaleRecord`**: handles a 412 response on save. `reloadLatest` refetches the user with `forced: true`, which re-hydrates the form and refreshes the ETag.
- **`useLeaveGuard` / `markSaved`**: warns before navigating away from a dirty form while the session is authenticated.
- **`useAxiosUploadProgress` / `sendUserUpdate`**: sends the `PATCH` through `updateUser`, with the avatar and an upload progress bar when a file is attached.
- **`onUserSaved`**: clears the local `imageUpload` File so the next save doesn't re-upload it, calls `markSaved`, and shows a success toast.
- **`submitForm`**: clears the error and stale state, then calls `handleSubmit`. It is a no-op without a route id or loaded record. A changed role (`role !== (target.role ?? '')`) goes through `requestAccessConfirmation` first. If the role is confirmed, the profile `PATCH` goes first (skipped when no profile field or image changed), then the role endpoint (`assign-role`, or `revoke-role` for the empty "no staff role" choice). Cancelling the dialog sends nothing and leaves the form editable.
- **Store actions** used: `watchUser`, `updateUser`, `fetchUser`, `activateUser`, `deactivateUser` and `applyAccessChange`, plus the `currentUser` and `loading` refs.
- **UI pieces** imported: `ItemDetailLayout`, `ItemDetailHero`, `CardDetail`, `RecordAsideCard`, `CardMaterialStat`, `FormImageUpload`, `InlineErrorAlert` and `UserAccessDialog`.

## Relationships
- **`src/modules/users/store.ts` (`useUsersStore`)**: source of `currentUser`/`loading` and the user fetch, update, activate, deactivate and access-change actions.
- **`src/modules/users/schemas.ts` (`usersSchema`)**: supplies the shared field rules for `editSchema`.
- **`src/modules/users/composables/use-role-options.ts`**: provides `grantableRoles` and `roleOptions` for the role select.
- **`src/modules/users/composables/use-user-access-dialog.ts`**: drives the confirm dialog for role changes and deactivation.
- **`src/modules/users/composables/use-user-summary.ts`**: provides the hero text and chip labels.
- **`src/modules/users/components/UserAccessDialog.vue`**: the confirmation dialog rendered by this page.
- **`src/modules/users/tests/user-edit-view.spec.ts`**: the view's test suite.
- **`src/infrastructure/utils/logger.ts` and `src/modules/account/views/TwoFactorChallenge.vue`**: graph neighbors, but no interaction with either appears in the visible portion of the file.

## Notes
- Status is not a `PATCH` field. It is two buttons, `activate` and `deactivate`, shown only when the server's `actions` allow them. Deactivating uses the same confirm dialog because it logs the account out everywhere.
- The role is also not a `PATCH` field. It is sent to its own endpoint after the profile has saved. An editor who may not assign roles can still save the profile, because an unchanged role never reaches that endpoint.
- Disabled states follow `actions`: no `update` disables the profile fields, and no `assignRole` disables the role.
- `useLeaveGuard` references `session`, which is declared later in the script. This works only because the callback is evaluated lazily.
- Validation messages are thunks resolved at parse time, so the schema is built once and still follows the active language.
