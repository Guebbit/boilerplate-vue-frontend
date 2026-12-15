---
source: src/modules/account/tests/e2e/keyboard.cy.ts
source_sha256: d6149885a6db3afa71ecbf6e14b0fc97030644971f18ab36f213ac4c3bd824f9
context_sha256: 4d12ccdc707161f014ff4cdb5f91eada693a7569d14671d98ba1b0937a34a338
generated_at: 2026-12-14T10:19:41.054422+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/account/tests/e2e/keyboard.cy.ts

## Purpose
Cypress end-to-end spec for the keyboard behaviour of the account's three persistent two-factor dialogs: enrolling a factor, the one-time backup codes, and the code prompt that guards removing a factor. These dialogs must not close on Escape, because dismissing would lose a half-made enrolment or the only view of the codes. The spec therefore does not use `expectDialogKeyboardPattern`. It asserts instead that each dialog survives Escape, keeps focus inside, and makes no write.

## Key elements
- `ACTIVE_OVERLAY` – the `.v-overlay--active` selector, which Vuetify puts on every open dialog. Focus must never leave it on Tab.
- `expectEscapeLeavesItOpen(dialog)` – helper that:
  - checks the dialog is visible;
  - presses Escape and checks it is still visible;
  - presses Tab, then Shift+Tab, and checks the focused element stays inside `ACTIVE_OVERLAY`.
- `describe('two-factor dialogs by keyboard')` – a single test, `enrol, backup codes and code prompt stay open on Escape and keep focus inside`. Its `beforeEach` visits `/en`, restores state, then visits `/en` again.

## Relationships
- Imports `seedAccount` from `tests/support/e2e/scenario.ts`. The test calls `seedAccount('user')` to get the seeded user's `email`, which it uses to read the mailed two-factor code.

## Notes
- The test is skipped when no mailbox is available (`cy.skipUnlessMailbox()`), since enrolling needs a mailed code.
- The test walks the dialogs in sequence:
  1. Click `two-factor-add-email` and check the enrolment dialog.
  2. Type the mailed code and confirm to reach the backup-codes dialog.
  3. Close it only through its own buttons (`backup-codes-confirm-saved`, then `backup-codes-continue`).
  4. Click `two-factor-remove-email`, then confirm via `app-dialog-confirm`. The code prompt opens after that answer.
- The code-prompt selector is scoped under `ACTIVE_OVERLAY`, so it matches only the open overlay.
- The persistent dialogs' close buttons are exercised only in the account's other specs, except for the backup-codes buttons clicked here to move the flow along.
