---
source: src/modules/users/views/UserCreate.vue
source_sha256: 069ad286bc51ee1b47edca90a3889744ab8cb399ad90770acb10a22e4d86de9e
context_sha256: a535faff33999d137e054d2f3dbea710de46c77862f0e0f7f8ad7372078a5dc4
generated_at: 2026-12-29T06:10:59.935371+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/users/views/UserCreate.vue

## Purpose
Admin page for creating a user. It renders a form (email, username, optional avatar, role, locale, active flag) and submits it through the users store. There is no password field. The form tells the visitor that the new owner is emailed a link to choose their own credential. On success it opens the new user's detail page.

## Key elements
- **`<script>` block**: sets the component name to `UserCreatePage`.
- **`createSchema`**: `usersSchema` picked down to `email` and `username`, extended with optional `role`, `active`, `locale` and `imageUpload` (validated by `imageUploadSchema`).
- **`useStructureFormValidation`**: provides `form`, `formErrors`, `isDirty`, `isSubmitting`, `handleSubmit` and `applyServerErrors`.
  - `active` starts as `true`, which mirrors the API default.
  - The form element is read lazily from the `FormCard` ref.
  - Validation reruns when the locale changes.
  - Invalid input shows a `generic.fix-errors` toast.
- **`useRoleOptions()`**: supplies `grantableRoles` and `roleOptions`. The role `v-select` is shown only when `grantableRoles()` is non-empty.
- **`localeOptions`**: computed from `languageOptionsFor`, with names given in the current UI language.
- **`useLeaveGuard(isDirty, () => session.isAuth)`**: warns before a dirty form is abandoned. `markSaved()` lifts the guard after a successful save.
- **`useAxiosUploadProgress`**: `trackUpload` wraps the create call, and `uploadProgress` feeds `FormImageUpload`.
- **`useBlockingError`** and **`InlineErrorAlert`**: show a failed create inline next to the submit button instead of as a toast.
- **`usePageGone`**: checks whether the visitor has left the page.
- **`submitForm`**:
  1. Clears any previous submit error.
  2. Runs `handleSubmit`, which calls `createUser` with `requestOptions` from `trackUpload`.
  3. On success, calls `markSaved()`, shows a success toast, and pushes the `UserTarget` route with the new id unless the page is gone.
  4. On error, reports it if the page is gone. Otherwise it calls `applyServerErrors`, falling back to `reportSubmitError` for unmapped errors.
- **Template**: a `FormCard` (back link to `UsersList`, `lock-fields`) holding the fields, a setup-email note, and the inline error alert. Field errors show only after `showErrors` is true. Inputs carry `data-test` attributes.

## Relationships
- `src/modules/users/store.ts`: `createUser` is the only store action used. Per the file's own comment, the multipart-versus-JSON choice lives in the store.
- `src/modules/users/schemas.ts`: `usersSchema` supplies the base `email` and `username` validation.
- `src/modules/users/composables/use-role-options.ts`: supplies the role list and select items.
- `src/infrastructure/utils/logger.ts`: listed as a graph neighbor, but this file does not use it directly.
- `src/modules/account/views/TwoFactorChallenge.vue`: listed as a graph neighbor, but this file has no visible interaction with it.
- `src/modules/users/tests/user-create-view.spec.ts`: the view's spec file.

## Notes
- The navigation after a successful create is deliberately not awaited, and the eslint comment says `router.onError` reports navigation failures. A `NavigationFailure` therefore cannot turn a completed create into an error toast.
- If the page was left while the request was in flight, errors go to `reportSubmitError` rather than to field errors, because the fields no longer exist. The success navigation is also skipped.
- The `FormCard` template ref has an eslint-disable comment because TypeScript-ESLint cannot resolve the SFC instance type.
