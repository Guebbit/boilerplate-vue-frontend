---
source: src/modules/users/views/UserEdit.vue
source_sha256: 55cdd82c17d06abb524406d11d10ac19346e0df8620034fff464d98d629d37ed
context_sha256: b6a22a55735c104624115f37e77904a8d9200ce72b1db3a2856ec8b7f3b387c6
generated_at: 2026-12-29T06:11:12.706920+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/users/views/UserEdit.vue

## Purpose
Admin page for editing an existing user: username, role, locale, phone, website and avatar. It has no email or password field, because credentials belong to the account owner. Each control is gated by the row's server-provided `actions`. Role changes and deactivation go through a confirmation dialog before anything is sent.

## Key elements
- **`name: 'UserEditPage'`**: a separate `<script>` block that gives the SFC a stable name for devtools and `<KeepAlive>`.
- **`id` prop**: the route's user id.
- **`userWatch` / `currentUser`**: `watchUser(() => id, …)` from the users store. It re-reads on every open and on id change, with `staleTime: 0` so the text and ETag arrive together. `onError` is `useMissingRecord()`, which sends a 404 or 403 to the Error page.
- **`loadFailed` / `retryLoad`**: `loadFailed` is true only if the account never loaded. `retryLoad` calls `refetch`.
- **`editSchema`**: `usersSchema.pick({ username, phone, website })`, extended with `role`, `locale` and an optional `imageUploadSchema`. An empty avatar means "leave as is".
- **`formState`**: `useStructureFormValidation<UserEditForm>`. It revalidates on locale change, and `onInvalid` shows a toast.
- **`holdWhileSubmitting(...)`**: fills the form from `currentUser`, and refills it when the record changes unless there are unsaved edits. `role` falls back to `''` so the role-change comparison has a concrete baseline. It exposes `conflict`, `saved` and `refused`. Its saved callback clears the stale and submit-error state and shows a success toast.
- **`rowActions`, `canEditRole`**: `rowActions` is `currentUser.actions`. `canEditRole` needs `assignRole` and at least one grantable role. With no `update`, the profile fields are disabled. The status is two buttons, `activate` and `deactivate`, shown only when the server would accept them.
- **`useRoleOptions()`**: supplies `grantableRoles` and `roleOptions`.
- **`localeOptions`**: from `languageOptionsFor`.
- **`useUserAccessDialog()`**: exposes the dialog's open state, target, options and `request`/`confirm`/`cancel`. Requests here use `skipPicker: true`, so only the confirm step runs.
- **`useUserSummary(...)`**: provides `heroTitle`, `heroDescription`, `userRole` and `userStatus`.
- **`useBlockingError()`**: holds the inline `submitError` shown via `InlineErrorAlert`, with `report`, `warn` and `clear`.
- **`useStaleRecord(...)`**: handles a 412 on save or a re-read that moved a field under unsaved edits. "Reload latest" refetches and resets the form, which also refreshes the ETag.
- **`useAxiosUploadProgress()`** and **`sendUserUpdate`**: `sendUserUpdate` calls `updateUser` with the optional image, tracked by `trackUpload` so `FormImageUpload` can show progress. It is multipart only when a new avatar is attached.
- **`useLeaveGuard(isDirty, () => session.isAuth)`**: warns before leaving a dirty form.
- **`usePageGone()`**: tracks whether the page was left while a write was in flight.
- **UI pieces**: `ItemDetailLayout`, `CardDetail`, `RecordAsideCard`, `ItemDetailHero`, `CardMaterialStat`, `FormImageUpload`, `InlineErrorAlert` and `UserAccessDialog`.
- **`submitForm`**: referenced in the doc comments. The profile `PATCH` goes first, then the role goes to its own endpoint. This part of the file is not shown here.

## Relationships
- **`../store.ts`** (`useUsersStore`): provides `watchUser`, `updateUser`, `activateUser`, `deactivateUser`, `applyAccessChange` and the `loading` ref.
- **`../schemas.ts`**: `usersSchema` is the source of the username, phone and website rules, so they match the create form.
- **`../composables/use-user-access-dialog.ts`** and **`../components/UserAccessDialog.vue`**: the confirm step before a role change or deactivation.
- **`../composables/use-user-summary.ts`**: hero text plus role and status labels.
- **`../composables/use-role-options.ts`**: role select items and the grantable-roles check.
- **`tests/user-edit-view.spec.ts`**: the spec for this view.
- **`src/infrastructure/utils/logger.ts`**, **`AccountExportDownload.vue`** and **`TwoFactorChallenge.vue`**: listed as graph neighbors, but the visible part of this file shows no direct use of them.

## Notes
- The role is not a field of the profile `PATCH`. Save opens the access dialog when the role differs from the loaded record. The role is sent only after the profile saves.
- Status changes are actions (`activate` and `deactivate`), not `PATCH` fields. Deactivating goes through the same dialog because it logs the account out everywhere.
- Until the user loads, `rowActions` is undefined and every control reads as not allowed, which avoids flicker.
- The user is fetched by id, not taken from the store's selection. A failed read clears the selection, which would remove the baseline the form compares against.
- `session` is declared after the `useLeaveGuard` call that references it. The guard takes it through a lazy callback, so this works.
