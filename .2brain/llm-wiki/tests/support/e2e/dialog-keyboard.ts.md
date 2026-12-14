---
source: tests/support/e2e/dialog-keyboard.ts
source_sha256: 32194332fd847f34090f736dfe4d2b34b72c07c7fe5f9440e8dedec18aa83114
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-14T08:47:14.590075+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/support/e2e/dialog-keyboard.ts

## Purpose
A Cypress e2e helper that asserts the keyboard contract of a modal dialog in a single call, following the WAI-ARIA Authoring Practices "Dialog (Modal)" pattern: focus moves in on open, Tab stays inside, Escape closes, and focus returns to the opener. It uses real key presses (`cypress-real-events`) because a focus trap is native browser behaviour that synthetic `Tab` events can't reproduce.

## Key elements
- `expectDialogKeyboardPattern(opener, dialog, options?)` — the sole export. Runs the full check:
  1. Registers a `cy.intercept` on `POST|PUT|PATCH|DELETE` requests under the `apiUrl` Cypress env value, recording each write and letting it continue.
  2. Focuses the opener and presses Enter, then asserts the dialog is visible and focus is inside a `.v-overlay--active` element.
  3. Presses Tab (number of focusable controls in the dialog + 1), asserting after each press that focus is still inside the active overlay.
  4. Presses Escape and asserts the dialog no longer exists.
  5. Asserts focus is back on the opener if it still exists in the DOM; otherwise, if `fallbackFocus` is given, on that selector.
  6. Asserts that no writes were recorded.
- `DialogKeyboardOptions` — interface with an optional `fallbackFocus` selector, used when the opener has been removed (e.g. a deleted row).
- `FOCUSABLE_SELECTOR` (internal) — selector for links, enabled form controls, and non-`-1` `tabindex` elements, used to count the Tab presses.
- `ACTIVE_OVERLAY` (internal) — `.v-overlay--active`, the Vuetify overlay element focus must never leave.
- `READ_BY_POST` (internal) — regex `/\/search(?:\?|$)/` for POST requests that are really reads.

## Relationships
No graph neighbors. The helper is self-contained and relies only on Cypress globals (`cy`, `expect`), the `cypress-real-events` commands (`realPress`) and a `apiUrl` Cypress env value.

## Notes
- The extra Tab press beyond the control count is deliberate: a focus trap that leaks shows up on the last press.
- POSTs to a URL ending in `/search` (with an optional query string) are exempt from the "no writes" check. The stock board refreshes names through one while a dialog is open.
- If the opener is gone and no `fallbackFocus` is given, the focus-return check is skipped.
- The dialog and opener selectors are used as-is. The overlay check is Vuetify-specific.
