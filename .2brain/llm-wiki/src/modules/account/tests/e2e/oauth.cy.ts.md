---
source: src/modules/account/tests/e2e/oauth.cy.ts
source_sha256: 94fd55cbc14b78b4040be2f4ad8962b20f999bf56fffc36ba4e1fcc532a2224b
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-14T10:19:54.496884+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/account/tests/e2e/oauth.cy.ts

## Purpose
Cypress end-to-end suite for the OAuth login buttons, run against the backend's `fake` provider (real Google/GitHub can't be used in CI). The fake provider skips the consent screen but still round-trips the real `state` cookie, so clicking the button exercises the full chain: backend start route → backend callback → cookies set → frontend `/oauth/callback`. Demo-only, because `fake` is registered only by the backend's development doubles.

## Key elements
- `signUpUnverified(password)` — helper that signs up `oauth.demo@example.com` with the given password via `/en/signup`, confirms the home page, then logs out. This leaves an account with an unproven email (the "squatter" starting state).
- `describe('Social login (OAuth)')` — `beforeEach` visits `/en`, restores state, then visits `/en` again. Tests:
  - **New visitor sign-in** — clicking `[data-test=oauth-fake]` creates a pre-verified account and lands home. The profile shows the email and no `verify-banner`.
  - **`continue` redirect** — after sign-in, returns to `/en/profile?y=1` with the query preserved.
  - **Pre-account-takeover refusal** — a provider sign-in against an unverified password account is refused with `error=account_unverified` on `#oauth-callback-page`. Nothing is linked: the squatter's password still works and the verify banner is still shown.
  - **No link on email match** — once the address is verified through the mailed token, a provider sign-in gives `error=account_exists`. The owner then signs in with the password and connects the provider from the profile (`connected-connect-fake`). Afterwards the same account can be reached by either provider or password.
  - **2FA on a linked provider** — with email 2FA armed, a provider login lands on `/login/2fa` (`#two-factor-challenge-page`) rather than a session. Entering the mailed code completes the login.

## Relationships
No dependency-graph neighbors. The file is self-contained apart from the Cypress runtime, and it exercises frontend pages through their `data-test` attributes and page IDs. Comments reference the backend's `loginOrCreateFromOAuth`.

## Notes
- Every test begins with `cy.skipUnlessDemo()`, so the suite does nothing outside demo mode.
- The tests encode security rules. A provider's word alone doesn't hand over an unverified account. Sign-in never links by email match (the comments cite NIST SP 800-63C-4 3.8.1). Linking happens only from an authenticated session. A factor armed on the password path also gates provider logins.
- The tests share the fixed email `oauth.demo@example.com` and rely on `cy.restore()` in `beforeEach` to reset state between them.
- The file uses custom Cypress commands (`cy.restore`, `cy.logout`, `cy.emailTo`, `cy.enrollEmailTwoFactor`, `cy.typeMailedTwoFactorCode`) that are not defined here.
