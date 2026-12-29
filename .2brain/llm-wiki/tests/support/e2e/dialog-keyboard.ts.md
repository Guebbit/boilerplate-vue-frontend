---
source: tests/support/e2e/dialog-keyboard.ts
source_sha256: 32194332fd847f34090f736dfe4d2b34b72c07c7fe5f9440e8dedec18aa83114
context_sha256: 297edbaed2aaa4db2aa521d7f8b5666ade24fbb73c66b188bb9f553a228896a9
generated_at: 2026-12-29T06:16:42.936728+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/support/e2e/dialog-keyboard.ts

## Purpose
A Cypress support helper that checks, in one call, the keyboard contract of a modal dialog from the WAI-ARIA Authoring Practices Dialog (Modal) pattern. Focus moves in on open, Tab stays inside, Escape closes, and focus returns to the opener or to a fallback element. It also checks that opening and dismissing the dialog makes no API writes. It uses real key presses (`cypress-real-events`) instead of synthetic events, because a focus trap is browser behaviour and a synthetic `Tab` doesn't move focus.

## Key elements
- `expectDialogKeyboardPattern(opener, dialog, options?)` is the only function exported as a value. It runs these steps:
  1. Registers a `cy.intercept` on `POST|PUT|PATCH|DELETE` requests under the `apiUrl` env value (read with `cy.env(['apiUrl'])`). Each request is recorded and then continued.
  2. Focuses the `opener` and presses Enter. It asserts that `dialog` is visible and that the focused element is inside `.v-overlay--active`.
  3. Counts the focusable elements in the dialog and presses Tab that many times plus one. After each press it asserts focus is still inside the active overlay.
  4. Presses Escape and asserts that `dialog` no longer exists.
  5. If the opener is still in the DOM, asserts focus is back on it. Otherwise, if `options.fallbackFocus` is set, asserts focus is on that selector. If the opener is gone and no fallback is given, it makes no focus assertion.
  6. Asserts that the list of recorded writes is empty.
- `DialogKeyboardOptions` is an exported interface with an optional `fallbackFocus` selector. It is used when the opener no longer exists, for example a removed row.
- `FOCUSABLE_SELECTOR` (module-private) matches links with `href`, enabled form controls and buttons, and any `[tabindex]` other than `-1`.
- `ACTIVE_OVERLAY` (module-private) is `.v-overlay--active`, the class Vuetify puts on every open dialog.
- `READ_BY_POST` (module-private) is the regex `/\/search(?:\?|$)/`. It exempts search endpoints that use `POST` for reads, so they aren't counted as writes.

## Relationships
- `src/modules/users/tests/e2e/keyboard.cy.ts` and `tests/e2e/specs/journeys/in6-keep-a-webhook-healthy.cy.ts` are the neighbors listed in the dependency graph. They are the specs that use this helper to run the dialog keyboard assertion against their own opener and dialog selectors.

## Notes
- The extra Tab press is deliberate. A trap that leaks focus shows up on the press after the last control.
- The "no writes" check is made at the end of the test, not at the moment a write happens.
- The overlay check assumes a Vuetify dialog. A non-Vuetify dialog would not match `.v-overlay--active`.
- The helper depends on an `apiUrl` Cypress env value being available.
