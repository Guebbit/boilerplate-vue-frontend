---
tags:
  - 2brain
  - 2brain/module
  - project/boilerplate-vue-frontend
type: module
module: src/modules/account/components/
files: 21
updated: 2026-12-29T06:23:54.439347+00:00
---

# src/modules/account/components/

## Purpose

This module holds the Vue components for the `account` feature: sign-in and sign-up helpers, the profile page panels, the two-factor flows, and the app-wide banners and dialogs. It also supplies the account-related pieces that other pages slot in, such as privacy-page entries. The server stays the authority. Components that show state (permissions, password strength, staff enrollment) explain it to the user, and the server enforces it.

## Key parts

- **Profile page panels**
  - `ProfileAvatar`: uploads the picture as soon as one is picked, and removes it.
  - `ProfileAbout`: read-only card with role, dates, accepted Terms version and analytics consent.
  - `ProfilePermissions`: read-only list of what the account may do, built from the server's ability rules.
  - `ProfilePasswordChange`: collapsible form that asks for the current password.
  - `ProfileSessions`: lists devices, revokes one, or logs out everywhere.
  - `ProfileConnectedAccounts`: lists, unlinks and starts linking of OAuth providers.
  - `ProfileExportData`: requests a GDPR export and shows its status (building, ready, failed).
  - `ProfileDeleteAccount`: confirmation-gated account deletion that schedules erasure.
  - `ProfileTwoFactor`: lists armed 2FA methods, the methods that can still be added, and the backup-code count.
- **Two-factor enrolment**
  - `TwoFactorEnroll`: runs setup for one method and branches on `setup.delivers`, not on the method name.
  - `TwoFactorBackupCodes`: one-time, blocking screen that shows the codes once.
- **Global shell components**
  - `AppVerificationBanner`: warns about an unverified email and offers to re-send the verification mail.
  - `AppStaffEnrollmentBanner`: tells staff to set up an authenticator, driven by the server's `secondFactorRequired` flag.
  - `IdleSessionDialog`: the "still there?" prompt, opened two minutes before the idle or lifetime limit ends the session.
  - `ReauthDialog`: step-up re-authentication that calls `useReauthStore().reauth()` itself.
  - `IdleSessionDialog` and `ReauthDialog` are both mounted once by `LayoutDefault.vue`.
- **Auth form helpers**
  - `OAuthButtons`: the "Continue with <provider>" block used by Login and Signup.
  - `TermsAcceptanceCheckbox`: an unticked consent checkbox used by signup and password reset.
  - `PasswordStrengthMeter`: an advisory strength bar that never blocks submission.
  - `LinkTokenConfirmCard`: a shared card for pages where the emailed link is the credential. It reads the `#token=` fragment and spends the token only on an explicit submit, so mail scanners can't consume it.
- **Slot contributions to the privacy page**
  - `AccountPrivacyItem` goes into `privacy-sections`.
  - `AccountStorageRows` goes into `privacy-storage`.
  - A build without `account` omits both.

## How it connects

- **`src/modules/account/stores/`**: the components read and act through the stores. Examples are the credential store (`idle`, `lifetimeEndsAt`), the reauth store, the profile store (account deletion) and the abilities data from `GET /account`.
- **`src/modules/account/views/`**: pages use these components as building blocks. Login, Signup and password reset use `OAuthButtons`, `TermsAcceptanceCheckbox` and `PasswordStrengthMeter`. `LinkTokenConfirmCard` gets its wording and store call from the owning page. `ProfileExportData` points to the `AccountExportDownload.vue` view that the export email links to.
- **`src/modules/account/`**: this is the parent module. It contributes `AccountPrivacyItem` and `AccountStorageRows` to the privacy page slots, and the app shell mounts the banners and dialogs.
- **`src/infrastructure/utils/`**: shared utilities. `PasswordStrengthMeter` scores through `usePasswordStrength`. The doc evidence doesn't say which other utilities these components use.

## Where to start

- `ProfileTwoFactor.vue` with `TwoFactorEnroll.vue`: the most involved flow. They show the shared code prompt, the fresh-auth requirement and the `setup.delivers` branching.
- `ReauthDialog.vue`: the step-up mechanism that the sensitive profile actions rely on.

## Connected modules
```mermaid
flowchart LR
    m_src_modules_account_components["src/modules/account/components/"]
    m_src_infrastructure_utils["src/infrastructure/utils/<br/>23 files"]
    m_src_modules_account["src/modules/account/<br/>18 files"]
    m_src_modules_account_stores["src/modules/account/stores/<br/>9 files"]
    m_src_modules_account_views["src/modules/account/views/<br/>14 files"]
    m_src_modules_account_components --- m_src_infrastructure_utils
    m_src_modules_account_components --- m_src_modules_account
    m_src_modules_account_components --- m_src_modules_account_stores
    m_src_modules_account_components --- m_src_modules_account_views
    style m_src_modules_account_components stroke-width:3px
```

[[boilerplate-vue-frontend_src_infrastructure_utils|src/infrastructure/utils/]] · [[boilerplate-vue-frontend_src_modules_account|src/modules/account/]] · [[boilerplate-vue-frontend_src_modules_account_stores|src/modules/account/stores/]] · [[boilerplate-vue-frontend_src_modules_account_views|src/modules/account/views/]]

## Files
- `src/modules/account/components/AccountPrivacyItem.vue` — A small Vue component that contributes the account-deletion entry to the red box on the privacy page. Account deletion waits out a grace period before it becomes final. The component is contributed to the `privacy-sections` slot as one list item, so a build without the `account` module omits it. It only describes the text the operator must write. It doesn't contain the final legal text.
- `src/modules/account/components/AccountStorageRows.vue` — A Vue single-file component that renders the account module's cookies-and-storage rows as a single `<tbody>`. It covers what keeps a visitor signed in (`session`, `isAuth`, `rememberMe`, the device marker) and the OAuth hand-off keys. The module contributes it to the `privacy-storage` slot, so a build without `account` lists none of these rows.
- `src/modules/account/components/AppStaffEnrollmentBanner.vue` — A warning banner, mounted in the app shell so it appears on every page, that tells a signed-in staff member they must set up an authenticator app. Until one is armed, the staff role grants nothing and the staff menu is absent, so the banner explains why and links to the profile page. It relies on the server's `secondFactorRequired` flag (from `abilities` on `GET /account`), not on role names.
- `src/modules/account/components/AppVerificationBanner.vue` — A warning banner, mounted in the app shell so it appears on every page. It tells a signed-in visitor with an unverified email to confirm it, and lets them re-send the verification email. The checkout rejects unverified addresses (`EMAIL_NOT_VERIFIED`), so the warning needs to show before the visitor reaches it.
- `src/modules/account/components/IdleSessionDialog.vue` — The "still there?" prompt for the staff idle timeout. It is mounted once by `LayoutDefault.vue`. It counts down using the server's own numbers (`idle` and `lifetimeEndsAt` from the credential store) and opens two minutes before the session would end. It warns before whichever limit ends the session first, as a courtesy (WCAG 2.2.1). The server enforces both limits either way.
- `src/modules/account/components/LinkTokenConfirmCard.vue` — A shared card for "the link in your email is the credential" pages. It shows one token field prefilled from the URL `#token=` fragment and one submit button, with any error shown in place. The owning page supplies its wording, `data-test` hooks, the store call that spends the token, and the success route. The card handles reading and scrubbing the fragment, validation, the success toast and the redirect. Spending is behind a submit button instead of firing on mount, so a mail scanner that prefetches the URL can't spend the token.
- `src/modules/account/components/OAuthButtons.vue` — The shared "Continue with <provider>" block used by the Login and Signup views. It renders a divider, one button per enabled OAuth provider, and a notice linking the terms and privacy pages. A first sign-in with a provider creates the account, so the notice is where the terms are shown to the visitor. The backend stamps the acceptance when it creates that account. The component renders nothing when no provider is enabled.
- `src/modules/account/components/PasswordStrengthMeter.vue` — A live, advisory-only strength bar for a password field. It scores the password via `usePasswordStrength` and shows a colored progress bar plus a translated label. It renders nothing for an empty password and never blocks submission; the schema and server-side checks are the real gate. The breach warning is a separate component and is not handled here.
- `src/modules/account/components/ProfileAbout.vue` — A read-only "About" card on the account profile page. It shows what the account is: its role, creation and verification dates, the Terms version and date it accepted, and its statistics (analytics) consent answer. It reads the profile the page has already loaded and renders nothing while there is no profile.
- `src/modules/account/components/ProfileAvatar.vue` — The profile picture panel of the account profile page. It offers an image picker that uploads immediately on selection (no separate save step, since the picture is not part of the details form) and a button to remove the current picture. Upload and remove share a single blocking-error display next to the picker.
- `src/modules/account/components/ProfileConnectedAccounts.vue` — Profile-page panel that lists the OAuth sign-in providers (e.g. Google, GitHub) linked to the current account. It lets the user remove a link after confirmation and start connecting providers the deployment offers but the account hasn't linked yet. It never asks for a password itself. Stale sessions on sensitive actions are handled by the shared step-up prompt in the interceptor.
- `src/modules/account/components/ProfileDeleteAccount.vue` — A self-contained card on the profile page with a single "delete account" button. Clicking it opens the app's shared confirmation dialog. If the visitor accepts, it asks the profile store to lock the account and schedule its erasure. On success it sends the visitor Home and shows a toast with the erasure date. On failure it shows an inline error next to the button instead of a toast.
- `src/modules/account/components/ProfileExportData.vue` — A card on the profile page that lets a user request a GDPR export of their own data. The component does not receive the data. The API builds it in the background and emails a link to a download page (`src/modules/account/views/AccountExportDownload.vue`). The card shows the export's current status: building, ready until a date, or failed. It reads the status on load, so a reload or another device shows the same state.
- `src/modules/account/components/ProfilePasswordChange.vue` — A collapsible "change password" form for the profile page. It proves identity with the current password (no email round-trip, unlike the reset flow) and sits behind a toggle button so the profile page doesn't open with three forms visible at once.
- `src/modules/account/components/ProfilePermissions.vue` — A read-only profile card that lists what the signed-in account may do, one line per subject, based on the ability rules the server published to the session. It grants nothing; the server re-checks every write. It renders nothing when there are no permissions and no pending second-factor requirement.
- `src/modules/account/components/ProfileSessions.vue` — The devices panel on the profile page. It lists the visitor's live sign-ins as sessions, flags the current one, and lets each be revoked individually. It also has a "log out everywhere" button for when a credential leaks.
- `src/modules/account/components/ProfileTwoFactor.vue` — The account's two-factor authentication panel. It shows the armed 2FA methods (each removable, and an armed one can be replaced), the methods that could still be added, and the backup-codes count. Every mutation needs a code from an existing factor, collected through one shared code-prompt dialog. This comes on top of the fresh-auth the route already requires, which `ReauthDialog.vue` handles before these calls run.
- `src/modules/account/components/ReauthDialog.vue` — Step-up re-authentication prompt, mounted once by `LayoutDefault.vue` beside `<DialogHost />`. It asks the server which method the account can use (password, or an emailed code for accounts without a password). When the server's challenge lists `otp`, it also collects a second-factor code. On submit it calls `useReauthStore().reauth()` itself. A wrong answer keeps the dialog open for another try.
- `src/modules/account/components/TermsAcceptanceCheckbox.vue` — An unticked "I accept the Terms and have read the privacy notice" checkbox. It is shared by the signup page and the password-reset page. The password-reset page asks for it when the account has no Terms record, such as the setup page of a staff-created account. The user's own tick is the record, and the component never pre-ticks the box. Attributes such as `data-test` and the field-error props fall through to the underlying `v-checkbox`.
- `src/modules/account/components/TwoFactorBackupCodes.vue` — The one-time backup-codes screen for two-factor enrolment. It is shown once, right after a method is armed on an account that had no backup codes. The codes are never retrievable again, so the screen is blocking: the visitor must tick a "saved" checkbox before they can continue. Codes can be copied or downloaded as a text file.
- `src/modules/account/components/TwoFactorEnroll.vue` — Dialog card that enrolls one two-factor method. On mount it starts the setup (unless the parent already supplies one), then renders either the device half (QR code plus manual-entry secret) or the delivered half (a "code sent to…" message, an expiry countdown and a resend button). Both halves share a code field, a confirm button and a cancel button. The component never branches on the method string. It branches only on `setup.delivers`.

---
[[boilerplate-vue-frontend_INDEX|← boilerplate-vue-frontend index]]
