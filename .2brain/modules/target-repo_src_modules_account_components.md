---
tags:
  - 2brain
  - 2brain/module
  - project/target-repo
type: module
module: src/modules/account/components/
files: 21
updated: 2026-12-14T12:53:44.864313+00:00
---

# src/modules/account/components/

## Purpose

This module holds the Vue components of the `account` module. They cover the visitor's account lifecycle: sign-up and sign-in helpers, the profile page panels, step-up re-authentication, two-factor enrolment, and account-related banners and dialogs. It also holds the account module's contributions to the privacy page. The views in `src/modules/account/views/` use these components as building blocks.

## Key parts

- **Sign-in and sign-up helpers**
  - `OAuthButtons.vue` renders the "Continue with <provider>" block shared by Login and Signup. It shows the terms notice and renders nothing when no provider is enabled.
  - `PasswordStrengthMeter.vue` is an advisory-only strength bar built on `usePasswordStrength`. It never blocks submission.
  - `TermsAcceptanceCheckbox.vue` is the unticked terms checkbox, shared by signup and password reset.
  - `LinkTokenConfirmCard.vue` is the shared card for pages where the emailed link is the credential. It reads and scrubs the `#token=` fragment. It submits only on a button press, so mail scanners can't spend the token.
- **Profile page panels** (`Profile*.vue`)
  - `ProfileAbout.vue` and `ProfilePermissions.vue` are read-only. They show account details and what the account may do.
  - `ProfileAvatar.vue` uploads the picture as soon as one is picked.
  - `ProfilePasswordChange.vue` is a collapsible form that asks for the current password.
  - `ProfileConnectedAccounts.vue` lists, removes and adds OAuth providers.
  - `ProfileSessions.vue` revokes individual sessions or all of them ("logout everywhere").
  - `ProfileExportData.vue` requests a GDPR export and shows its status. The data arrives by emailed link.
  - `ProfileDeleteAccount.vue` asks for confirmation, then requests deletion.
  - `ProfileTwoFactor.vue` manages armed 2FA methods and backup codes. Every change needs a code from an existing factor.
- **Two-factor enrolment**
  - `TwoFactorEnroll.vue` arms one method. It branches on the setup's `delivers` flag, not on the method name.
  - `TwoFactorBackupCodes.vue` is the blocking, show-once screen for backup codes.
- **App-shell banners and dialogs**
  - `AppVerificationBanner.vue` warns about an unverified email and offers to resend the verification mail.
  - `AppStaffEnrollmentBanner.vue` warns staff who still need an authenticator app. It relies on the server's `secondFactorRequired` flag.
  - `ReauthDialog.vue` is the step-up dialog. It shows a password form, or a code flow for passwordless accounts, and adds an OTP field when the server demands it.
  - `IdleSessionDialog.vue` is the "still there?" prompt for the staff idle timeout. It counts down from the server's `idle` and `lifetimeEndsAt`. The server enforces the limits regardless.
- **Privacy-page contributions**
  - `AccountPrivacyItem.vue` goes in the `privacy-sections` slot.
  - `AccountStorageRows.vue` goes in the `privacy-storage` slot.
  - A build without the `account` module shows neither.

## How it connects

- **`src/modules/account/`**: the parent module owns the stores these components call (the profile store and `useReauthStore().reauth()`). It also registers the slot contributions for the privacy page.
- **`src/modules/account/views/`**: the views compose these components. For example, `ProfileExportData.vue` points to the download page `AccountExportDownload.vue`.
- **`LayoutDefault.vue`**: it mounts `ReauthDialog.vue` and `IdleSessionDialog.vue` once. The app shell mounts the two banners.
- **`src/infrastructure/utils/`**: shared utilities, such as the password-strength logic and the shared dialog and toast helpers, support these components.

## Where to start

- `ReauthDialog.vue` shows how the module handles the server's step-up challenge. Several profile panels depend on that flow.
- `LinkTokenConfirmCard.vue` is a compact example of the module's conventions: a shared component whose owning page supplies the wording and the store call.

## Connected modules
```mermaid
flowchart LR
    m_src_modules_account_components["src/modules/account/components/"]
    m_src_infrastructure_utils["src/infrastructure/utils/<br/>20 files"]
    m_src_modules_account["src/modules/account/<br/>99 files"]
    m_src_modules_account_views["src/modules/account/views/<br/>14 files"]
    m_src_modules_account_components --- m_src_infrastructure_utils
    m_src_modules_account_components --- m_src_modules_account
    m_src_modules_account_components --- m_src_modules_account_views
    style m_src_modules_account_components stroke-width:3px
```

[[target-repo_src_infrastructure_utils|src/infrastructure/utils/]] · [[target-repo_src_modules_account|src/modules/account/]] · [[target-repo_src_modules_account_views|src/modules/account/views/]]

## Files
- `src/modules/account/components/AccountPrivacyItem.vue` — A small Vue single-file component that contributes the account-deletion entry to the red box on the privacy page. It is registered in the `privacy-sections` slot as one list item. A build without the `account` module therefore shows none of it. The component holds only a description of the legal text the operator must write, not the text itself.
- `src/modules/account/components/AccountStorageRows.vue` — A Vue single-file component that renders the account module's cookies-and-storage rows as a single `<tbody>`. It covers what keeps a visitor signed in (`session`, `isAuth`, `rememberMe`, the device marker) and the OAuth hand-off keys. The module contributes it to the `privacy-storage` slot, so a build without `account` lists none of these rows.
- `src/modules/account/components/AppStaffEnrollmentBanner.vue` — A warning banner, mounted in the app shell so it appears on every page, that tells a signed-in staff member they must set up an authenticator app. Until one is armed, the staff role grants nothing and the staff menu is absent, so the banner explains why and links to the profile page. It relies on the server's `secondFactorRequired` flag (from `abilities` on `GET /account`), not on role names.
- `src/modules/account/components/AppVerificationBanner.vue` — A warning banner, mounted in the app shell so it appears on every page, that tells a signed-in visitor with an unverified email to confirm it. It exists because checkout rejects unverified addresses (`EMAIL_NOT_VERIFIED`), and the warning should reach the visitor before they hit that error. It offers one action: resend the verification email.
- `src/modules/account/components/IdleSessionDialog.vue` — The "still there?" prompt for the staff idle timeout. It is mounted once by `LayoutDefault.vue` and counts down from the server's own numbers (`idle` and `lifetimeEndsAt`). It opens two minutes before the session would end, so a person who is reading rather than acting is asked instead of dropped (WCAG 2.2.1). The server enforces both limits regardless; this dialog is the courtesy layer.
- `src/modules/account/components/LinkTokenConfirmCard.vue` — A shared card for "the link in your email is the credential" pages. It shows one token field prefilled from the URL `#token=` fragment, plus a submit button and an in-place error. The owning page supplies its wording, `data-test` hooks, the store call that spends the token, and the success route. The card handles the rest: reading and scrubbing the fragment, validation, the success toast and the redirect. Submission is deliberately a button press rather than an auto-fire on mount, so a mail scanner prefetching the URL cannot spend the token.
- `src/modules/account/components/OAuthButtons.vue` — The shared "Continue with <provider>" block used by the Login and Signup views. It renders a divider, one button per enabled OAuth provider, and a terms/privacy notice. A first sign-in with a provider creates the account, so the notice is where the terms are shown to the visitor (the backend records the acceptance when it creates the account). It renders nothing when no provider is enabled.
- `src/modules/account/components/PasswordStrengthMeter.vue` — A live, advisory-only strength bar for a password field. It scores the password via `usePasswordStrength` and shows a colored progress bar plus a translated label. It renders nothing for an empty password and never blocks submission; the schema and server-side checks are the real gate. The breach warning is a separate component and is not handled here.
- `src/modules/account/components/ProfileAbout.vue` — A read-only "About" card on the account profile page. It shows what the account is: its role, creation and verification dates, the Terms version and date it accepted, and its statistics (analytics) consent answer. It reads the profile the page has already loaded and renders nothing while there is no profile.
- `src/modules/account/components/ProfileAvatar.vue` — The profile picture panel of the account profile page. It offers an image picker that uploads immediately on selection (no separate save step, since the picture is not part of the details form) and a button to remove the current picture. Upload and remove share a single blocking-error display next to the picker.
- `src/modules/account/components/ProfileConnectedAccounts.vue` — Connected-accounts panel for the profile page. It lists the OAuth sign-in providers (e.g. Google, GitHub) linked to the current account, lets the user remove each one after a confirmation, and offers "connect" buttons for offered providers not yet linked. It never asks for a password itself: sensitive actions answer a stale session with the shared step-up challenge, which the interceptor's prompt handles.
- `src/modules/account/components/ProfileDeleteAccount.vue` — A self-contained card holding the profile page's "delete account" button. Clicking it asks for confirmation through the app's shared dialog, then requests account deletion from the profile store. The account is locked immediately and erased after a grace period. On success the local session is already gone, so the visitor is sent Home with a toast giving the erasure date. On failure the error is shown inline next to the button.
- `src/modules/account/components/ProfileExportData.vue` — A card on the profile page that lets a user request a GDPR export of their own data. The component does not receive the data. The API builds it in the background and emails a link to a download page (`src/modules/account/views/AccountExportDownload.vue`). The card shows the export's current status: building, ready until a date, or failed. It reads the status on load, so a reload or another device shows the same state.
- `src/modules/account/components/ProfilePasswordChange.vue` — A collapsible "change password" form for the profile page. It proves identity with the current password (no email round-trip, unlike the reset flow) and sits behind a toggle button so the profile page doesn't open with three forms visible at once.
- `src/modules/account/components/ProfilePermissions.vue` — A read-only card for the profile page that lists what the current account may do, one line per subject, based on the rule sets the server published. It grants nothing; the server re-checks every write. It also shows a warning when a staff role still waits for an authenticator app.
- `src/modules/account/components/ProfileSessions.vue` — Device-sessions panel for the account profile. It lists the visitor's live sign-ins as sessions, lets them revoke each one individually, and offers a "logout everywhere" button. Revoking the current session is allowed (the API treats it as a logout), so the component navigates away afterwards.
- `src/modules/account/components/ProfileTwoFactor.vue` — The account's two-factor authentication panel. It lists armed 2FA methods (each removable; an armed one can also be replaced), the methods that could still be added, and the backup-codes count. Every mutation requires a code from an existing factor, collected through one shared code-prompt dialog, on top of the fresh-auth the route already demands (handled by a reauth dialog before these calls are reached).
- `src/modules/account/components/ReauthDialog.vue` — Step-up re-authentication dialog, mounted once by `LayoutDefault.vue` beside `<DialogHost />`. It asks the server which method the account can use, then shows the matching form: a password field, or, for a passwordless account, a "send code" button plus a field for the mailed code. When the server's challenge demands a second factor, it adds an OTP field and sends it in the same call as the first proof. It submits through `useReauthStore().reauth()` itself and stays open after a wrong answer.
- `src/modules/account/components/TermsAcceptanceCheckbox.vue` — An unticked "I accept the Terms and have read the privacy notice" checkbox, shared by the signup page and the password-reset page. The password-reset page asks for it when the account has no Terms record, such as the setup page of a staff-created account. The holder's own tick is the record, so the component never pre-ticks the box.
- `src/modules/account/components/TwoFactorBackupCodes.vue` — The one-time backup-codes screen for two-factor enrolment. It is shown once, right after a method is armed on an account that had no backup codes. The codes are never retrievable again, so the screen is blocking: the visitor must tick a "saved" checkbox before they can continue. Codes can be copied or downloaded as a text file.
- `src/modules/account/components/TwoFactorEnroll.vue` — Enrollment card for arming one two-factor method. On mount it starts the setup (unless the parent already supplies one), then renders either a device-method half (QR code plus manual-entry secret) or a delivered-method half ("code sent to…", expiry countdown, resend button), plus a code field and Cancel/Confirm actions. It never branches on the method string, only on the setup's `delivers` flag.

---
[[target-repo_INDEX|← target-repo index]]
