---
source: src/modules/account/views/Profile.vue
source_sha256: c6217965d02e5c8f2852d7e6a835df73eed043ad0e666c8098ac44ee18aeffec
context_sha256: 5723b05ba449b500aa964516a36aadbaa028d028767aebf586da693d1a96cff3
generated_at: 2026-12-29T06:01:19.442323+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/account/views/Profile.vue

## Purpose
The signed-in visitor's profile page (component name `ProfilePage`). It hosts the edit form for the user-owned fields of the account record (username, locale, phone, website, analytics consent). Beside the form it composes the avatar, password, 2FA, connected-accounts, sessions, export, about, permissions and delete-account panels. It also renders any panels other modules contribute to the `profile-sections` slot, such as the address book.

## Key elements
- **Two script blocks**: a plain `<script>` block sets `name: 'ProfilePage'`, and `<script setup>` holds the logic.
- **`onMounted(fetchProfile)`**: the page loads its own record. After a hard reload only the shell's viewer projection exists. A fresh `GET /account` also supplies the ETag the first save sends back.
- **`ProfileForm`**: the interface for the editable fields (`username`, `locale`, `phone`, `website`, `analyticsConsent`).
- **`profileSchema`**: `usersSchema.pick({ username, phone, website })`.
- **`useStructureFormValidation`**: provides `form`, `formErrors`, `showErrors`, `isDirty`, `resetForm`, `handleSubmit` and `applyServerErrors`. It revalidates on locale change and toasts `generic.fix-errors` when the form is invalid.
- **`useLeaveGuard(isDirty, () => session.isAuth)`**: warns before unsaved values are lost on navigation. A forced sign-out does not trigger it.
- **`holdWhileSubmitting`**: hydrates the form from `profile`, and re-hydrates when the record changes, but never over unsaved edits. It returns `conflict`, `saved` and `refused`. Its third callback handles a save that was thought lost but was actually taken: it clears the stale and error state, toasts `profile-page.success-update`, and applies the language preference.
- **`consent.$onAction`**: when the analytics banner grants or denies consent and the form is dirty, the form's `analyticsConsent` follows it.
- **`watch(locale)`**: when the header switcher changes the language, a dirty form adopts it. It does not do so while submitting or for draft languages (`isDraftLanguage`).
- **`languageOptions`**: a computed list from `languageOptionsFor`, labelled in the current locale.
- **`applyLanguagePreference(saved)`**: calls `router.replace` with the new `:locale` param and the existing query. It does this only when the saved language is supported and differs from the current one. It never rejects.
- **`useBlockingError`**: `saveError`, `saveErrorType`, `reportSaveError`, `warnSave` and `clearSaveError`. A failed save shows in place next to the button instead of as a toast.
- **`useStaleRecord`**: `isStale`, `handleStaleSave`, `reloadLatest` and `clearStale`. It handles a 412 or a record that changed under unsaved edits. "Reload latest" calls `fetchProfile(true)` and then `resetForm()`.
- **`submitForm`**: does nothing while `conflict` is set. Otherwise it runs `handleSubmit`, returns early if the form is not dirty or a save is already in flight, and clears the previous save error and stale state. The rest of its body is not visible here.
- **Other imports**: `useCountdown` and `emailVerifyResendRetryAfter` (resend-verification cooldown), `requestEmailChange`, `cancelPendingEmailChange` and `resendPendingEmail` (pending email-change flow), `toRequestBody`, `absentIs`, `isAnswered` and `InlineErrorAlert`.

## Relationships
- **`stores/profile.ts`**: `useAccountProfileStore` supplies `profile`, `savingProfile` and `changingPendingEmail`. It also supplies the actions `fetchProfile`, `updateProfile`, `requestEmailChange`, `cancelPendingEmailChange` and `resendPendingEmail`.
- **`components/Profile*.vue`** (Avatar, PasswordChange, TwoFactor, ConnectedAccounts, DeleteAccount, Sessions, ExportData, About, Permissions): imported and composed as sibling panels. Per the file's own comments, each owns its own store slice.
- **`email-verification.ts`**: provides `emailVerifyResendRetryAfter`.
- **`composables/use-countdown.ts`**: provides `useCountdown`.
- **`infrastructure/utils/logger.ts`**: listed as a neighbor, but no use of it is visible in the portion shown.
- **`tests/profile-page.spec.ts`, `tests/profile-stale-record.spec.ts`**: tests of the page and of its stale-record handling.
- **Shared infrastructure**: the session store, analytics-consent store, leave guard, locale overrides and slot registry (`useSlot`).

## Notes
- **Panel order**: it is deliberate. `ProfileDeleteAccount` comes last so the most destructive control is not reached on the way to other forms.
- **`imageUrl` is never sent**: the form omits it because `ProfileAvatar.vue` is the only writer. Sending the loaded value back would overwrite a fresh avatar and orphan the uploaded file.
- **Language change is routing only**: the locale guard loads and activates the language from the `:locale` param. Switching the i18n runtime first would make the change invisible to that guard. The same pattern is documented in `AppLanguageSwitcher.vue`.
- **`submitForm` is a closure**: it captures `session.viewer?.id` before saving, so the promise tail acts only for the person who started the save.
- **Fields outside this form**: role and account state belong to the admin endpoints, and the password has its own flow. The address is not part of this form's schema.
