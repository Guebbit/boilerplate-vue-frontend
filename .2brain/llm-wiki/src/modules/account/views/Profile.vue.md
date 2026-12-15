---
source: src/modules/account/views/Profile.vue
source_sha256: eb28357835dafefa14fd953aed86243ea5e45ec6c4470555c35ed55f72a70091
context_sha256: 5723b05ba449b500aa964516a36aadbaa028d028767aebf586da693d1a96cff3
generated_at: 2026-12-14T10:35:13.330305+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/account/views/Profile.vue

## Purpose
The signed-in visitor's profile page (component name `ProfilePage`). It hosts the record-edit form (username, locale, phone, website, analytics consent) and composes the avatar, password, 2FA, connected accounts, sessions, export, about, permissions and delete-account panels as siblings. Each panel owns its own store slice. It also renders panels that other modules contribute through the `profile-sections` slot.

## Key elements
- **Two script blocks**: a plain `<script>` that only sets `name: 'ProfilePage'` (for devtools and `<KeepAlive>`), and a `<script setup lang="ts">` with the logic.
- **`fetchProfile` on `onMounted`**: the page loads its own record. The session restore only fills the shell's viewer projection. Without this call, a hard reload of `/profile` mounted an empty form. The read always asks the server, so it also obtains the ETag the first save sends back.
- **`ProfileForm`**: local interface for the edited record. Every field is optional and nullable.
- **`useStructureFormValidation`** (from `@guebbit/vue-toolkit`): provides `form`, `formErrors`, `isDirty`, `validate`, `revealErrors`, `setInitialData`, `resetForm` and `applyServerErrors`. It is built on `usersSchema`, bound to `formElement`, revalidates when `locale` changes, and toasts `generic.fix-errors` on invalid input.
- **`useLeaveGuard(isDirty, () => session.isAuth)`**: warns before unsaved edits are lost. A forced sign-out is not treated as a choice to leave.
- **Hydration `watch` on `profile`**: sets the baseline (`setInitialData` + `resetForm`) only while the form is not dirty, so server state never overwrites typing.
- **`languageOptions`**: built from `supportedLanguages`, with titles from `generic.<code>`.
- **`applyLanguagePreference(saved)`**: calls `router.replace` with the saved locale as the `:locale` param. It does so only if the locale changed and is supported. It never rejects.
- **`useBlockingError`**: holds the save's own blocked state (`saveError`, `saveErrorType`, `reportSaveError`, `warnSave`, `clearSaveError`), shown in place instead of as a toast.
- **`useStaleRecord`**: handles a 412 on save. `reloadLatest` calls `fetchProfile(true)` and re-baselines the form.
- **`submitForm`**:
  - Validates. If invalid, it calls `revealErrors`.
  - Returns early if the form is unchanged or a save is in flight.
  - Builds the body with `toRequestBody('UpdateAccountBody', …, profile.value)`, then calls `updateProfile`.
  - On success it re-baselines, toasts `profile-page.success-update`, then applies the language preference.
  - On error it tries the stale handler first, then `applyServerErrors`, with `reportSaveError` for unmapped errors.
- **Pending-email handling**: `requestEmailChange`, `cancelPendingEmailChange`, `resendPendingEmail`, `changingPendingEmail`, `emailVerifyResendRetryAfter` and `useCountdown` are imported or destructured. The file shown here cuts off before their use, so their exact behavior isn't covered on this page.

## Relationships
- **`src/modules/account/stores/profile.ts`** (`useAccountProfileStore`): source of `profile`, `savingProfile` and `changingPendingEmail`, and of the actions `updateProfile`, `fetchProfile`, `requestEmailChange`, `cancelPendingEmailChange` and `resendPendingEmail`.
- **`src/modules/account/components/Profile*.vue`** (Avatar, PasswordChange, TwoFactor, ConnectedAccounts, DeleteAccount, Sessions, ExportData, About, Permissions): imported as the page's panels.
- **`src/modules/account/email-verification.ts`**: supplies `emailVerifyResendRetryAfter`.
- **`src/modules/account/composables/use-countdown.ts`**: supplies `useCountdown`.
- **`src/infrastructure/utils/logger.ts`**: a graph neighbor, but not visibly used in the portion of the file shown.
- **`src/modules/account/tests/profile-page.spec.ts`, `src/modules/account/tests/profile-stale-record.spec.ts`**: tests for the page and its stale-record (412) handling.
- Other imports not in the neighbor list: `useSessionStore`, `usersSchema`, `useSlot`, `useBlockingError`, `useStaleRecord`, `toRequestBody`, `useLeaveGuard` and `InlineErrorAlert`.

## Notes
- **Panel order**: it is deliberate. `ProfileDeleteAccount` is last so the most destructive control is not on the way to the password form or sessions list.
- **No `imageUrl` in the save body**: only `ProfileAvatar.vue` writes it. Sending it back would overwrite a fresh avatar and orphan the uploaded file.
- **No `email` in the save body**: email has its own form and step-up flow.
- **Body shape**: an untouched `analyticsConsent` is omitted, and an emptied phone or website is sent as `null`.
- **Routing only**: `applyLanguagePreference` does not switch the i18n runtime. The locale guard decides by comparing the route param to the active language, so switching directly would hide the change from it. The same pattern is documented in `AppLanguageSwitcher.vue`.
- **Session check**: `submitForm` captures `session.viewer?.id` before saving. It skips the success and error handling if a different person is signed in when the request settles.
- **Analytics consent**: this field lets a visitor withdraw consent after signup (GDPR Art. 7(3)).
