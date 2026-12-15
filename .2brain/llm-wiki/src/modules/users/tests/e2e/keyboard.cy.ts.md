---
source: src/modules/users/tests/e2e/keyboard.cy.ts
source_sha256: cd24d7bf552e50eab349563f7533989190b342ad710eb4b00c2f079540f1d3b6
context_sha256: 448c1fc805167aeea2f0a17e4211af1ede0cb501c8bb3b02b5663c0e6cf453c8
generated_at: 2026-12-14T11:14:03.807203+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/users/tests/e2e/keyboard.cy.ts

## Purpose
A Cypress end-to-end spec that checks the keyboard behavior of the users module's access dialog. The dialog is a modal that follows the WAI-ARIA Dialog pattern. Focus moves into the dialog on open, Tab stays inside it, Escape closes it without writing anything, and focus returns to the opener.

## Key elements
- `describe('users dialogs by keyboard')`: the single test suite.
- `beforeEach`: visits `/en`, calls `cy.restore()`, then calls `cy.loginAs('admin')`. Each test therefore starts from restored state, logged in as admin.
- `it('the manage-access dialog traps Tab, closes on Escape and hands focus back')`:
  - Gets an account in the `user` role with `cy.accountInRole('user')`.
  - Visits `/en/users/<account.id>`.
  - Calls `expectDialogKeyboardPattern` with the opener `[data-test=user-manage-access]` and the dialog `[data-test=user-access-dialog]`.

## Relationships
- Imports `expectDialogKeyboardPattern` from `tests/support/e2e/dialog-keyboard.ts`. That shared helper runs the actual keyboard assertions. This spec only supplies the page, the opener selector and the dialog selector.

## Notes
- The keyboard assertions are not in this file. To see exactly what is checked, read `dialog-keyboard.ts`.
- The spec uses the custom Cypress commands `cy.restore`, `cy.loginAs` and `cy.accountInRole`. Their definitions are not in this file.
- Elements are located with `data-test` attributes, so those attributes on the opener and the dialog must stay in place.
- The test uses the `/en` locale prefix.
