---
tags:
  - 2brain
  - 2brain/module
  - project/boilerplate-vue-frontend
type: module
module: src/modules/account/views/
files: 14
updated: 2026-12-29T06:24:14.740730+00:00
---

# src/modules/account/views/

## Purpose

This module holds the routed page components for the account feature. They cover the whole account lifecycle: sign-up, login (including two-factor and deletion-grace-period steps), OAuth return, password reset and setup, email verification and change, account restore, data export download, the signed-in profile page, and the terms page. The views are mostly thin. They set up forms and routing, and they hand the real work to the account auth store and to shared components.

## Key parts

- **Sign-in flow**
  - `Login.vue` is the email/password form, with remember-me, a password-reset link and OAuth buttons. After authenticating it routes to a normal redirect, a two-factor challenge, or an account-restore offer.
  - `TwoFactorChallenge.vue` is the second step. The visitor answers with a code from an armed method or with a backup code. The route is public because the challenge token is the credential. A visitor with no live challenge goes back to `Login`.
  - `AccountRestoreChallenge.vue` is the last step when the account is in its deletion grace period. The visitor can restore the account, which starts a session, or leave. A visitor with no pending offer goes back to `Login`.
  - `OAuthCallback.vue` is the landing page for the OAuth redirect. It covers both sign-in and connecting a provider (`?linked=<provider>`). The router guard has already restored the session, so the view only picks the next destination or shows an error.
- **Registration and passwords**
  - `Signup.vue` is the validated registration form. It creates the account through the auth store.
  - `PasswordResetRequest.vue` asks for an email and sends an antibot token. Per the module doc, it shows the same acknowledgement whether or not the account exists.
  - `PasswordResetConfirm.vue` sets a new password from an emailed token. A `mode` prop selects `reset` or `setup` (the staff-triggered `account-setup` link). Both modes use the same token and endpoint.
- **Emailed-link confirmations.** These are public pages where the link token is the credential. Several are thin wrappers around the shared `LinkTokenConfirmCard`, each configured with its own translation keys, test IDs, action and success route.
  - `VerifyEmailConfirm.vue`
  - `EmailChangeConfirm.vue`: the token goes to the new address.
  - `EmailChangeUndo.vue`: the token goes to the old address. On success it routes to `Login`, because the server ended every session.
  - `AccountRestore.vue`: cancels a pending account deletion.
- **Signed-in pages**
  - `Profile.vue` (`ProfilePage`) has the edit form for user-owned fields. It composes the avatar, password, 2FA, connected-accounts, sessions, export, about, permissions and delete-account panels. It also renders panels that other modules contribute to the `profile-sections` slot, such as the address book.
  - `AccountExportDownload.vue` is the target of the "export ready" email. It requires authentication and a fresh session. The download happens on a button click, not on mount, so a mail scanner that prefetches the link can't trigger it.
- **`TermsPage.vue`** is a dedicated terms-of-service page. It opens with a red "LEGAL TEXT MISSING" placeholder that the operator must replace, because the repository ships no legal wording.

## How it connects

- **`src/modules/account/` and `account/stores/`**: These views are the module's routed pages. Authentication, signup, token-spend and restore actions go through the account auth store, and the router guard (`tryRestoreAuth`) restores the session before `OAuthCallback.vue` mounts.
- **`src/modules/account/components/`**: Views use the shared pieces here, notably `LinkTokenConfirmCard` and the profile panels that `Profile.vue` composes.
- **Other modules**: The dependency graph links this module to `users`, `locales`, `api-keys`, `personal-tokens`, `webhooks`, `notes` and `src/infrastructure/utils/`. The page descriptions don't say how each is used. Profile fields such as locale and the `profile-sections` slot, which other modules fill, are the clearest points of contact.

## Where to start

- `Login.vue`: it opens the login flow and shows how outcomes branch to `TwoFactorChallenge.vue` and `AccountRestoreChallenge.vue`.
- `EmailChangeConfirm.vue`: it is the smallest example of the thin-wrapper pattern around `LinkTokenConfirmCard` that the other emailed-link pages follow.
- `Profile.vue`: read it next to see how the signed-in page is assembled.

## Connected modules
```mermaid
flowchart LR
    m_src_modules_account_views["src/modules/account/views/"]
    m_src_infrastructure_utils["src/infrastructure/utils/<br/>23 files"]
    m_src_modules_account["src/modules/account/<br/>18 files"]
    m_src_modules_account_components["src/modules/account/components/<br/>21 files"]
    m_src_modules_account_stores["src/modules/account/stores/<br/>9 files"]
    m_src_modules_api_keys["src/modules/api-keys/<br/>9 files"]
    m_src_modules_locales["src/modules/locales/<br/>21 files"]
    m_src_modules_notes["src/modules/notes/<br/>18 files"]
    m_src_modules_personal_tokens["src/modules/personal-tokens/<br/>15 files"]
    m_src_modules_users["src/modules/users/<br/>15 files"]
    m_src_modules_webhooks["src/modules/webhooks/<br/>19 files"]
    m_src_modules_account_views --- m_src_infrastructure_utils
    m_src_modules_account_views --- m_src_modules_account
    m_src_modules_account_views --- m_src_modules_account_components
    m_src_modules_account_views --- m_src_modules_account_stores
    m_src_modules_account_views --- m_src_modules_api_keys
    m_src_modules_account_views --- m_src_modules_locales
    m_src_modules_account_views --- m_src_modules_notes
    m_src_modules_account_views --- m_src_modules_personal_tokens
    m_src_modules_account_views --- m_src_modules_users
    m_src_modules_account_views --- m_src_modules_webhooks
    style m_src_modules_account_views stroke-width:3px
```

[[boilerplate-vue-frontend_src_infrastructure_utils|src/infrastructure/utils/]] · [[boilerplate-vue-frontend_src_modules_account|src/modules/account/]] · [[boilerplate-vue-frontend_src_modules_account_components|src/modules/account/components/]] · [[boilerplate-vue-frontend_src_modules_account_stores|src/modules/account/stores/]] · [[boilerplate-vue-frontend_src_modules_api-keys|src/modules/api-keys/]] · [[boilerplate-vue-frontend_src_modules_locales|src/modules/locales/]] · [[boilerplate-vue-frontend_src_modules_notes|src/modules/notes/]] · [[boilerplate-vue-frontend_src_modules_personal-tokens|src/modules/personal-tokens/]] · [[boilerplate-vue-frontend_src_modules_users|src/modules/users/]] · [[boilerplate-vue-frontend_src_modules_webhooks|src/modules/webhooks/]]

## Files
- `src/modules/account/views/AccountExportDownload.vue` — The page the "your data export is ready" email links to. It reads the account export's status and, when the export is `ready`, lets a signed-in user download it with a button. The route requires authentication, and the download route asks for a fresh session. The comments say the step-up interceptor prompts for that transparently, so a forwarded email doesn't give anyone the file. The download is a button click, not an on-mount action, so a mail scanner that prefetches the link can't trigger it.
- `src/modules/account/views/AccountRestore.vue` — Public page that the "your account is scheduled for deletion" email links to. The one-time token in the link is the credential, so the route has no auth guard and works for signed-out visitors. The page renders a `LinkTokenConfirmCard` configured to cancel the pending account deletion.
- `src/modules/account/views/AccountRestoreChallenge.vue` — Guest-route page shown as the last step of a sign-in to an account that is in its deletion grace period. Credentials have already been verified but no session exists yet. The visitor can restore the account, which redeems the claim check, starts a session and redirects as a normal login would. Or they can leave, and the account is erased on schedule. A visitor who arrives with no pending offer (a reload or bookmark) is sent back to `Login`.
- `src/modules/account/views/EmailChangeConfirm.vue` — Public confirm page for an email change. The token mailed to the NEW address is the credential. The page is a thin wrapper that configures the shared `LinkTokenConfirmCard` form with email-change-specific translation keys, test IDs, the spend action, and the post-success route. The server treats this token as a different type from the verify-email token.
- `src/modules/account/views/EmailChangeUndo.vue` — Public page for undoing an email change. The link is sent to the old email address, and its token (a distinct token type on the server) serves as the credential. The page is a thin wrapper that configures the shared `LinkTokenConfirmCard` form with undo-specific copy, test IDs and the spend action. On success it routes to `Login`, because the server ended every session and there is no signed-in state to return to.
- `src/modules/account/views/Login.vue` — The login page for the account module. It renders an email/password form (with "remember me", a password visibility toggle, a password-reset link and OAuth buttons). It validates the form, authenticates through the auth store, and sends the visitor to the next step. That step depends on the outcome: a normal redirect, a two-factor challenge, or an account-restore offer.
- `src/modules/account/views/OAuthCallback.vue` — Landing page for the OAuth redirect chain, covering both sign-in and a signed-in account connecting a provider (`?linked=<provider>`). The session has already been restored by `tryRestoreAuth` in the router's global guard before this view mounts. The view only decides where to go next, or shows a translated error with a link back to `/login`.
- `src/modules/account/views/PasswordResetConfirm.vue` — Public page where a visitor sets a new password using a one-time emailed token. It serves two routes through a `mode` prop: `reset` (plain password reset) and `setup` (the `account-setup` link from the mail staff trigger when they create an account). Both modes use the same token and the same endpoint.
- `src/modules/account/views/PasswordResetRequest.vue` — Public page where a visitor enters their email to request a password-reset token. It validates the email, sends the request (with an antibot token), and reports the outcome. The module doc says it shows the same acknowledgement whether or not the account exists, to avoid account enumeration.
- `src/modules/account/views/Profile.vue` — The signed-in visitor's profile page (component name `ProfilePage`). It hosts the edit form for the user-owned fields of the account record (username, locale, phone, website, analytics consent). Beside the form it composes the avatar, password, 2FA, connected-accounts, sessions, export, about, permissions and delete-account panels. It also renders any panels other modules contribute to the `profile-sections` slot, such as the address book.
- `src/modules/account/views/Signup.vue` — The account sign-up page (component name `SignupPage`). It renders a validated registration form (email, password, password confirmation, terms and analytics consent, optional avatar) and calls the account auth store to create the account. After a successful signup it either completes the sign-in flow or sends the visitor to the login page.
- `src/modules/account/views/TermsPage.vue` — Dedicated terms-of-service page. It is its own component, not a shared paragraph renderer, because legal copy needs its own structure (headings, lists, numbered clauses). The repository ships no legal wording, so the page opens with a red "LEGAL TEXT MISSING" placeholder box that the operator replaces before going live.
- `src/modules/account/views/TwoFactorChallenge.vue` — The second step of the login flow. It lets a visitor answer the two-factor challenge that `Login.vue` opened, using a code from an armed method or a backup code. The route is public because the challenge token is the credential, not a session. A visitor who arrives with no live challenge (a reload or a bookmark) is redirected back to `Login`.
- `src/modules/account/views/VerifyEmailConfirm.vue` — Public page that confirms an email address using a token from an emailed link. The visitor is not necessarily signed in, since the token is the credential. The page is a thin wrapper. It supplies the store action, translation keys, test IDs and success route to a shared confirm-card component.

---
[[boilerplate-vue-frontend_INDEX|← boilerplate-vue-frontend index]]
