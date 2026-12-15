---
tags:
  - 2brain
  - 2brain/module
  - project/target-repo
type: module
module: src/modules/account/views/
files: 14
updated: 2026-12-14T12:53:58.809215+00:00
---

# src/modules/account/views/

## Purpose

This module holds the route-level pages for the account module's user-facing flows. They cover signing up and logging in, two-factor and account-restore challenges, password reset, email verification and change, the OAuth landing page, the profile page, and the terms page. Most pages configure shared components and delegate work to account stores. Many are public routes where an emailed or in-flight token is the credential, not a session.

## Key parts

- **Sign-in flow**
  - `Login.vue` renders the email/password form in a `FormCard` and validates it against a schema derived from the shared users schema. It authenticates through the account auth store. Depending on the outcome, it redirects normally, starts a two-factor challenge, or starts an account-deletion restore flow.
  - `TwoFactorChallenge.vue` is the second step. It requests a code for delivered methods, then accepts a code or a backup code. Its challenge token is the credential.
  - `AccountRestoreChallenge.vue` is a guest-route step for accounts in their deletion grace period. The visitor can restore the account, which starts a session as a normal login would, or leave and let the deletion go ahead.
  - `TwoFactorChallenge.vue` and `AccountRestoreChallenge.vue` both redirect back to `Login` when no challenge or offer is pending, for example after a reload or bookmark.
  - `OAuthCallback.vue` is the landing page for the OAuth redirect chain. The router's global guard has already restored the session, so the view only picks the next destination or shows a translated error. It handles both sign-in and connecting a provider (`?linked=<provider>`).
- **Registration**
  - `Signup.vue` is the registration form. It has email, password, confirmation, an optional avatar, terms and analytics consent, and an optional human check. It validates with zod, creates the account, optionally uploads the avatar, then redirects the new session.
  - `TermsPage.vue` is the terms-of-service page. The repository ships no legal wording, so it shows a "LEGAL TEXT MISSING" placeholder that the operator must replace.
- **Emailed-link pages**
  - `EmailChangeConfirm.vue` and `EmailChangeUndo.vue` use the token sent to the new or old address. Undo routes to `Login` on success, because the server ended every session.
  - `VerifyEmailConfirm.vue` confirms an email address from a token link.
  - `AccountRestore.vue` cancels a pending account deletion from the deletion email. It is public and has no auth guard.
  - These four are thin wrappers. They supply translation keys, test IDs, the store action and the success route to a shared confirm card (`LinkTokenConfirmCard`).
- **Password reset**
  - `PasswordResetRequest.vue` takes an email address. It always shows the same acknowledgement, so it doesn't reveal which accounts exist.
  - `PasswordResetConfirm.vue` sets a new password from an emailed token. A `mode` prop serves both the `reset` route and the `setup` (`account-setup`) route used when staff create an account. On success it shows a toast and redirects to `Login`.
- **Signed-in pages**
  - `Profile.vue` (`ProfilePage`) hosts the record-edit form for username, locale, phone, website and analytics consent. It composes the avatar, password, 2FA, connected accounts, sessions, export, about, permissions and delete-account panels as siblings, each owning its own store slice. It also renders panels that other modules contribute through the `profile-sections` slot.
  - `AccountExportDownload.vue` is the target of the "export ready" email. It shows the export status and lets a signed-in user download the file. The download asks for a fresh session through the step-up interceptor, so a forwarded email doesn't give anyone the file.

## How it connects

- **`src/modules/account/` and `src/modules/account/components/`**: the views use the account auth store and the other account stores. They also use the panels and shared cards from the account components, such as `LinkTokenConfirmCard` and the panels `Profile.vue` composes.
- **`src/modules/users/`**: `Login.vue` derives its form schema from the shared users schema.
- **Other modules, via the `profile-sections` slot**: `Profile.vue` renders panels that other modules contribute through this slot. The dependency graph links this module to `api-keys`, `notes`, `webhooks` and `locales`, but the evidence here doesn't say how each one connects. The evidence doesn't say whether those links come from that slot or from the locale setting on the profile form.
- **`src/infrastructure/utils/`**: it is listed as a dependency, but the evidence here doesn't say which utilities the views use.

## Where to start

- `Login.vue`: it begins the main auth flow and branches into the two-factor and restore challenges.
- `Profile.vue`: it shows how the signed-in page is assembled from independent panels and extension slots.
- `VerifyEmailConfirm.vue`: it is the smallest example of the thin-wrapper pattern around `LinkTokenConfirmCard`.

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

[[target-repo_src_infrastructure_utils|src/infrastructure/utils/]] · [[target-repo_src_modules_account|src/modules/account/]] · [[target-repo_src_modules_account_components|src/modules/account/components/]] · [[target-repo_src_modules_api-keys|src/modules/api-keys/]] · [[target-repo_src_modules_locales|src/modules/locales/]] · [[target-repo_src_modules_notes|src/modules/notes/]] · [[target-repo_src_modules_users|src/modules/users/]] · [[target-repo_src_modules_webhooks|src/modules/webhooks/]]

## Files
- `src/modules/account/views/AccountExportDownload.vue` — The page that the "your data export is ready" email links to. It reads the account export's status and lets a signed-in user download the finished file. The route is `auth`, and the download route asks for a fresh session, which the step-up interceptor prompts for. A forwarded email therefore doesn't give anyone the file.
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
- `src/modules/account/views/TermsPage.vue` — Dedicated terms-of-service page for the account module. It is its own component rather than a generic paragraph renderer because legal copy needs its own structure. The repository ships no legal wording, so the page opens with a red "LEGAL TEXT MISSING" placeholder box that the operator must replace before going live.
- `src/modules/account/views/TwoFactorChallenge.vue` — The second step of the login flow. After `Login.vue` opens a two-factor challenge, this page lets the visitor request a code (for delivered methods) and submit it, or submit a backup code. It is a public route: the challenge token is the credential, not a session. A visitor who arrives with no live challenge (reload, bookmark) is redirected back to `Login`.
- `src/modules/account/views/VerifyEmailConfirm.vue` — Public page that confirms an email address using a token from an emailed link. The visitor is not necessarily signed in, since the token is the credential. The page is a thin wrapper. It supplies the store action, translation keys, test IDs and success route to a shared confirm-card component.

---
[[target-repo_INDEX|← target-repo index]]
