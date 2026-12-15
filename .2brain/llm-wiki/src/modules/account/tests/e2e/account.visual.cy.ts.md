---
source: src/modules/account/tests/e2e/account.visual.cy.ts
source_sha256: afa814858f5eae1c00504316ecd8c714329a32cbca781fd870c12be8c84811ab
context_sha256: a554abe3ee70a2d6b877d571a129ef25fc6aaedfb6eb49e78f9b2fdedcad5b81
generated_at: 2026-12-14T10:19:21.030299+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/account/tests/e2e/account.visual.cy.ts

## Purpose
Declares the account module's visual-regression screens for the Cypress sweep. The sweep mechanism lives in `tests/support/e2e/visual-sweep.ts`; this file only names the screens to snapshot. Baselines are stored in `__snapshots__/` beside this file, so they are deleted along with the module.

## Key elements
- **Login sweep (`'account'`)**: snapshots `/en/login` (waits for `#login-page`) at `desktop` and `phone` viewports.
- **Signed-in sweep (`'account — signed in'`, run as `'user'`)**:
  - `profile, 2FA panel off`: `/en/profile` in its default state, with nothing armed.
  - `profile, 2FA backup codes`: a `prepare` step enrolls email 2FA through the UI.
    - It clicks add-email, types the mailed code with `cy.typeMailedTwoFactorCode` and confirms.
    - It then waits for the backup-codes panel.
    - It also redacts the backup codes list, which is random on every enrollment.
- **2FA login challenge sweep (`'account — 2FA login challenge'`)**: `login, 2FA challenge` has a `prepare` step that:
  - logs in as `user`;
  - enrolls email 2FA with `cy.enrollEmailTwoFactor`;
  - logs out;
  - submits the login form again;
  - waits for `#two-factor-challenge-page`.
- **`PROFILE_REDACT`**: masks `[data-test=profile-about] dd`, because the about card's dates are stamped at seeding time.
- **`PROFILE_REDACT_IF_PRESENT`**: masks `[data-test=consultation-row]`. These rows exist only after staff has read the profile, so a fresh demo may have none.

## Relationships
- `tests/support/e2e/visual-sweep.ts`: provides `sweepVisual(name, screens, [user])`. Each screen takes `name`, `route`, `readySelector`, and optionally `viewports`, `prepare`, `redact` and `redactIfPresent`.
- `tests/support/e2e/scenario.ts`: provides `seedAccount('user')`, which supplies the email and password used in the enrollment and login steps.
- The `prepare` steps also use custom Cypress commands defined elsewhere: `skipUnlessMailbox`, `typeMailedTwoFactorCode`, `loginAs`, `enrollEmailTwoFactor` and `logout`.

## Notes
- This sweep is not part of `npm run complete`. Run it with `npm run test:e2e:visual`.
- Re-record baselines with `npm run test:e2e:visual:update`, and only after inspecting the diff image.
- The 2FA scenarios call `cy.skipUnlessMailbox()` and skip when no mailbox is available. The backup-codes case reads the code from the demo outbox.
- The 2FA challenge is held in the Pinia store's memory, so `cy.visit` alone cannot reach it and a scripted login is needed.
- The challenge sweep takes no user argument, so it starts signed out.
