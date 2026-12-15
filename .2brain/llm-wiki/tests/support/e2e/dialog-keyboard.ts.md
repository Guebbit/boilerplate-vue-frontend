---
source: tests/support/e2e/dialog-keyboard.ts
source_sha256: 32194332fd847f34090f736dfe4d2b34b72c07c7fe5f9440e8dedec18aa83114
context_sha256: ab065c941e7a16342a6b77b457fa5f7b5c992ecf45486183436e59c5830f1028
generated_at: 2026-12-14T11:56:35.145984+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/support/e2e/dialog-keyboard.ts

## Purpose
A Cypress support helper that asserts the keyboard contract of a modal dialog in a single call. It follows the WAI-ARIA Authoring Practices "Dialog (Modal)" pattern: focus moves in on open, Tab stays inside, Escape closes, and focus returns to the opener. It uses real key presses (`cypress-real-events`) because a focus trap is browser behaviour and synthetic `Tab` events don't move focus.

## Key elements
- `expectDialogKeyboardPattern(opener, dialog, options?)`: the only function exported as a value. It takes the opener selector, the dialog selector and optional `DialogKeyboardOptions`. The test sequence:
  1. Registers a `cy.intercept` on `${apiUrl}/**` for POST/PUT/PATCH/DELETE. It records each write and lets the request continue.
  2. Focuses the opener, presses Enter, and asserts the dialog is visible.
  3. Asserts focus is inside an active Vuetify overlay.
  4. Counts the focusable elements in the dialog and presses Tab that many times plus one, asserting after each press that focus is still inside the overlay.
  5. Presses Escape and asserts the dialog no longer exists.
  6. Asserts focus is back on the opener. If the opener is gone, it asserts focus is on `fallbackFocus`, when one is given.
  7. Asserts that no writes were recorded.
- `DialogKeyboardOptions`: an interface with an optional `fallbackFocus` selector. It is used when the opener no longer exists after the dialog closes, such as a removed row.
- `FOCUSABLE_SELECTOR`: a module-private selector for the elements Tab can reach (enabled links, buttons, inputs, selects and textareas, plus `[tabindex]` other than `-1`).
- `ACTIVE_OVERLAY`: a module-private constant set to `.v-overlay--active`, the element Vuetify gives every open dialog.
- `READ_BY_POST`: a module-private regex matching `/search` URLs. POSTs to these are treated as reads and not counted as writes.

## Relationships
- `src/modules/users/tests/e2e/keyboard.cy.ts` is the listed neighbour in the dependency graph. It is the spec that uses this helper to run the dialog keyboard check.

## Notes
- The helper needs the Cypress env value `apiUrl` (read with `cy.env`) to scope the write-detection intercept.
- It relies on Vuetify's `.v-overlay--active` class and on `cypress-real-events` (`cy.realPress`).
- The extra Tab press is deliberate. A leaking focus trap shows up on the press after the last control.
- If the opener is gone and no `fallbackFocus` is supplied, the final focus-return assertion is skipped.
- The "no writes" check treats POSTs to `/search` as reads. The comment cites the stock board's name refresh as the reason.
