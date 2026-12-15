---
source: src/modules/users/views/UserCreate.vue
source_sha256: efaf9bee03b154ef837d1c2f08c7ebbff0351006b556ed1b2536d90b014590a6
context_sha256: a535faff33999d137e054d2f3dbea710de46c77862f0e0f7f8ad7372078a5dc4
generated_at: 2026-12-14T11:17:22.212644+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/users/views/UserCreate.vue

## Purpose
Admin-facing "create user" page. It renders a form (email, username, avatar, role, locale, active flag) and creates the user through the users store. There is no password field. The new owner is emailed a link to choose their own credential, and the form shows a note saying so. After a successful create, it navigates to the new user's detail page.

## Key elements
- **Named script block**: `export default { name: 'UserCreatePage' }` gives the SFC a stable name for devtools and `<KeepAlive>`. `<script setup>` can't declare one itself.
- **`createSchema`**: `usersSchema.pick({ email, username })` extended with optional `role`, `active`, `locale`, and `imageUpload` (`imageUploadSchema`). It is built once.
- **`useStructureFormValidation<UserCreateForm>`** (from `@guebbit/vue-toolkit`): provides the form state, errors, dirty and submitting flags, `handleSubmit`, and `applyServerErrors`.
  - `active` starts as `true`, matching the API default for `CreateUserRequest.active`.
  - Validation re-runs when `locale` changes (`revalidateOn`).
  - A failed validation shows the `generic.fix-errors` toast.
  - The `<form>` element is read lazily from the `FormCard` ref.
- **`useRoleOptions()`**: supplies `grantableRoles` and `roleOptions` for the role select.
- **`localeOptions`**: computed from `supportedLanguages`, with titles translated from `generic.<code>`.
- **`useLeaveGuard(isDirty, () => session.isAuth)`**: warns before a dirty form is abandoned. `markSaved()` lifts the guard after a successful save.
- **`useAxiosUploadProgress`**: `trackUpload` wraps the create call and exposes `uploadProgress` for `FormImageUpload`.
- **`useBlockingError`**: `submitError`, `reportSubmitError`, and `clearSubmitError`, rendered through `InlineErrorAlert` next to the submit button.
- **`submitForm`**:
  1. Clears the previous error.
  2. Runs `handleSubmit` and calls `createUser` with `email`, `username`, `role`, `active`, `locale`, and `imageUpload`, passing the tracked `requestOptions`.
  3. On success, calls `markSaved()`, shows the `user-create-page.success-create` toast, and does a fire-and-forget `router.push` to the `UserTarget` route with the new `id`, built with `routerLinkI18n`.
  4. On failure, calls `applyServerErrors`. Errors that can't be mapped to a field go to `reportSubmitError`.
- **Template**: a `FormCard` (back link to `UsersList`, loading bound to `isSubmitting`) containing the fields. Each field shows validation errors through `fieldErrorProps` once `showErrors` is true. Fields carry `data-test` attributes: `user-email`, `user-username`, `user-setup-email-note`, `user-role`, `user-locale`, `user-active`, and `user-create-submit-error`.

## Relationships
- **`src/modules/users/store.ts`** (`useUsersStore`): supplies `createUser`. Per the file's header comment, the store decides between multipart (avatar attached) and JSON submission.
- **`src/modules/users/schemas.ts`**: `usersSchema` is the base for the email and username validation.
- **`src/modules/users/composables/use-role-options.ts`**: provides the role list and select items. The role select is hidden when `grantableRoles()` is empty.
- **`src/modules/users/tests/user-create-view.spec.ts`**: the spec for this view.
- **`src/infrastructure/utils/logger.ts`**: listed as a graph neighbor, but this file doesn't import or use it directly.
- **`src/modules/account/views/TwoFactorChallenge.vue`**: listed as a graph neighbor, but this file has no visible interaction with it.
- **Other imports**:
  - `FormCard`, `FormImageUpload`, and `InlineErrorAlert` for the UI.
  - `useSessionStore` for the leave guard.
  - `useNotificationsStore` for toasts.
  - `@/i18n` for `supportedLanguages`.

## Notes
- Create failures that can't be mapped to a field block the form inline through `InlineErrorAlert`, not through a toast. Validation failures and success do use toasts.
- The navigation after a successful create is deliberately not awaited, so a `NavigationFailure` can't turn a completed create into an error toast. Router errors are reported through `router.onError`.
- `markSaved()` runs before the redirect so the leave guard doesn't block it.
- There is an ESLint suppression on the `formElement` getter, because TypeScript-ESLint can't fully resolve the `FormCard` instance type.
