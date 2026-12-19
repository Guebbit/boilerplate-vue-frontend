---
tags:
  - 2brain
  - 2brain/module
  - project/target-repo
type: module
module: src/modules/account/views/
files: 14
updated: 2026-12-19T06:53:52.745894+00:00
---

# src/modules/account/views/

## Purpose

This module holds the route-level pages for the account module. They cover signing up and logging in, the second steps of login (two-factor and account-restore challenges), and password reset and setup. They also cover email-change, undo and verification links, the OAuth landing page, the signed-in profile, the data-export download and the terms page. Most pages are public and use a one-time emailed token or a challenge token as the credential instead of a session.

## Key parts

- **Sign-in flow**
  - `Login.vue` (component `LoginPage`) renders the email/password form in a `FormCard`. It validates against a schema derived from the shared users schema and authenticates through the account auth store. Depending on the outcome, it redirects normally, starts a two-factor challenge, or starts an account-deletion restore flow.
  - `TwoFactorChallenge.vue` is the second step. The visitor can request a code (for delivered methods) and submit it, or submit a backup code. The challenge token is the credential.
  - `AccountRestoreChallenge.vue` is a guest-route page shown when the account is in its deletion grace period. Restoring redeems the claim check and starts a session. Leaving lets the erasure proceed on schedule.
  - Both challenge pages send visitors with no live challenge or offer (reload, bookmark) back to `Login`.
  - `OAuthCallback.vue` is the landing page after the OAuth redirect, for sign-in and for connecting a provider (`?linked=<provider>`). The router's global guard has already restored the session, so the view only picks the next destination or shows an error with a link to `/login`.
- **Registration**
  - `Signup.vue` has the registration form: email, password and confirmation, optional avatar, terms and analytics consent, and an optional human check. It validates with zod, creates the account, optionally uploads the avatar, then redirects the new session.
  - `TermsPage.vue` is the terms-of-service page. The repository ships no legal wording, so it opens with a red "LEGAL TEXT MISSING" placeholder box that the operator replaces before going live.
- **Emailed-link pages (public, token as credential)**
  - `EmailChangeConfirm.vue`, `EmailChangeUndo.vue`, `VerifyEmailConfirm.vue` and `AccountRestore.vue` are thin wrappers. Each configures a shared confirm card with its own translation keys, test IDs and store action. The undo page routes to `Login` on success, because the server ended every session.
  - `AccountRestore.vue` has no auth guard and cancels a pending account deletion via `LinkTokenConfirmCard`.
  - `PasswordResetRequest.vue` always shows the same acknowledgement, whether or not the account exists.
  - `PasswordResetConfirm.vue` serves two routes through a `mode` prop: `reset` and `setup` (the `account-setup` link sent when staff create an account). On success it shows a toast and redirects to `Login`.
- **Signed-in pages**
  - `Profile.vue` (component `ProfilePage`) hosts the record-edit form (username, locale, phone, website, analytics consent). It composes the avatar, password, 2FA, connected accounts, sessions, export, about, permissions and delete-account panels as siblings. Each panel owns its own store slice. It also renders panels other modules contribute through the `profile-sections` slot.
  - `AccountExportDownload.vue` is the target of the "export is ready" email. It needs an authenticated session, and the download route asks for a fresh one through the step-up interceptor. The download is a button rather than an on-mount action, so mail-scanner prefetching can't trigger it.

## How it connects

- **`src/modules/account/` and `src/modules/account/components/`:** the views are thin compositions over the account module's stores and components. The components include `FormCard`, `LinkTokenConfirmCard` and the profile panels. The stores supply the auth and token-spending actions.
- **`src/modules/users/`:** the login form's validation schema is derived from the shared users schema.
- **`src/modules/locales/`:** the views use translation keys. `Profile.vue` also edits the locale preference.
- **`src/infrastructure/utils/`, the repository root, and `api-keys`, `notes` and `webhooks`:** these appear as dependency-graph neighbours. The documented purposes don't show specifics beyond the `profile-sections` slot, which lets other modules add profile panels.

## Where to start

- `Login.vue` shows the main auth flow and where it branches into the two-factor and restore challenges.
- `EmailChangeConfirm.vue` is a small example of the thin-wrapper pattern used by the token-link pages. `Profile.vue` is next if you're working on signed-in features.

## Connected modules
```mermaid
flowchart LR
    m_src_modules_account_views["src/modules/account/views/"]
    m_src_infrastructure_utils["src/infrastructure/utils/<br/>20 files"]
    m_src_modules_account["src/modules/account/<br/>99 files"]
    m_src_modules_account_components["src/modules/account/components/<br/>21 files"]
    m_src_modules_api_keys["src/modules/api-keys/<br/>21 files"]
    m_src_modules_locales["src/modules/locales/<br/>44 files"]
    m_src_modules_notes["src/modules/notes/<br/>40 files"]
    m_src_modules_users["src/modules/users/<br/>34 files"]
    m_src_modules_webhooks["src/modules/webhooks/<br/>38 files"]
    m_src_modules_account_views --- m_src_infrastructure_utils
    m_src_modules_account_views --- m_src_modules_account
    m_src_modules_account_views --- m_src_modules_account_components
    m_src_modules_account_views --- m_src_modules_api_keys
    m_src_modules_account_views --- m_src_modules_locales
    m_src_modules_account_views --- m_src_modules_notes
    m_src_modules_account_views --- m_src_modules_users
    m_src_modules_account_views --- m_src_modules_webhooks
    style m_src_modules_account_views stroke-width:3px
```

[[target-repo_ROOT|/ (repository root)]] · [[target-repo_src_infrastructure_utils|src/infrastructure/utils/]] · [[target-repo_src_modules_account|src/modules/account/]] · [[target-repo_src_modules_account_components|src/modules/account/components/]] · [[target-repo_src_modules_api-keys|src/modules/api-keys/]] · [[target-repo_src_modules_locales|src/modules/locales/]] · [[target-repo_src_modules_notes|src/modules/notes/]] · [[target-repo_src_modules_users|src/modules/users/]] · [[target-repo_src_modules_webhooks|src/modules/webhooks/]]

## Files
- `src/modules/account/views/AccountExportDownload.vue` — The page that the "your data export is ready" email links to. It reads the current export's status and, when the export is ready, lets a signed-in user download it with a button. The route needs an authenticated session. The download route asks for a fresh one, and the step-up interceptor prompts for it transparently. A forwarded mail therefore gives nobody the file. The download is a button, not an on-mount action, so a mail scanner that prefetches the link can't trigger it.
- `src/modules/account/views/AccountRestore.vue` — Public page that the "your account is scheduled for deletion" email links to. The one-time token in the link is the credential, so the route has no auth guard and works for signed-out visitors. The page renders a `LinkTokenConfirmCard` configured to cancel the pending account deletion.
- `src/modules/account/views/AccountRestoreChallenge.vue` — Guest-route page shown as the last step of a sign-in to an account that is in its deletion grace period. Credentials have already been verified but no session exists yet. The visitor can restore the account, which redeems the claim check, starts a session and redirects as a normal login would. Or they can leave, and the account is erased on schedule. A visitor who arrives with no pending offer (a reload or bookmark) is sent back to `Login`.
- `src/modules/account/views/EmailChangeConfirm.vue` — Public confirm page for an email change. The token mailed to the new address is the credential. The page is a thin wrapper that configures a shared `LinkTokenConfirmCard` with this flow's translation keys, test hooks, and the store action that spends the token.
- `src/modules/account/views/EmailChangeUndo.vue` — Public page for undoing an email change. The link is sent to the old email address, and its token (a distinct token type on the server) serves as the credential. The page is a thin wrapper that configures the shared `LinkTokenConfirmCard` form with undo-specific copy, test IDs and the spend action. On success it routes to `Login`, because the server ended every session and there is no signed-in state to return to.
- `src/modules/account/views/Login.vue` — The login page (component name `LoginPage`). It renders an email/password form inside a `FormCard`, validates it against a schema derived from the shared users schema, and authenticates through the account auth store. Depending on the login outcome, it redirects normally, starts a two-factor challenge, or starts an account-deletion restore flow.
- `src/modules/account/views/OAuthCallback.vue` — Landing page for the OAuth redirect chain, covering both sign-in and a signed-in account connecting a provider (`?linked=<provider>`). The session has already been restored by `tryRestoreAuth` in the router's global guard before this view mounts. The view only decides where to go next, or shows a translated error with a link back to `/login`.
- `src/modules/account/views/PasswordResetConfirm.vue` — Public page where a visitor sets a new password using an emailed one-time token. It serves two routes through a `mode` prop: `reset` (the normal reset link) and `setup` (the `account-setup` link sent when staff create an account). On success it shows a toast and redirects to `Login`.
- `src/modules/account/views/PasswordResetRequest.vue` — Public page where a visitor enters an email address to request a password reset token. The view's own doc comment says it always shows the same acknowledgement whether or not the account exists, so it does not reveal which accounts are registered. The e2e test is cited for that assertion.
- `src/modules/account/views/Profile.vue` — The signed-in visitor's profile page (component name `ProfilePage`). It hosts the record-edit form (username, locale, phone, website, analytics consent) and composes the avatar, password, 2FA, connected accounts, sessions, export, about, permissions and delete-account panels as siblings. Each panel owns its own store slice. It also renders panels that other modules contribute through the `profile-sections` slot.
- `src/modules/account/views/Signup.vue` — The signup page of the account module. It renders a registration form (email, password, confirmation, optional avatar, terms and analytics consent, optional human check) inside a `FormCard`. It validates the form with zod, creates the account, optionally uploads the avatar, then redirects the new session.
- `src/modules/account/views/TermsPage.vue` — Dedicated terms-of-service page for the account module. It is its own component rather than a shared paragraph renderer, since legal copy needs its own structure (headings, lists, numbered clauses). The repository ships no legal wording. The page opens with a red "LEGAL TEXT MISSING" placeholder box that the operator replaces before going live.
- `src/modules/account/views/TwoFactorChallenge.vue` — The second step of the login flow. After `Login.vue` opens a two-factor challenge, this page lets the visitor request a code (for delivered methods) and submit it, or submit a backup code. It is a public route: the challenge token is the credential, not a session. A visitor who arrives with no live challenge (reload, bookmark) is redirected back to `Login`.
- `src/modules/account/views/VerifyEmailConfirm.vue` — Public page that confirms an email address using a token from an emailed link. The visitor is not necessarily signed in, since the token is the credential. The page is a thin wrapper. It supplies the store action, translation keys, test IDs and success route to a shared confirm-card component.

---
[[target-repo_INDEX|← target-repo index]]
