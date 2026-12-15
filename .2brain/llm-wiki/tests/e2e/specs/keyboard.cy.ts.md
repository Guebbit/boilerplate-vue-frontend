---
source: tests/e2e/specs/keyboard.cy.ts
source_sha256: e2d9c920d15524665f82d6c5264bbb1283150b07719f74ce2bd2547d7d20a1c2
context_sha256: 69d719a4084c9d96dae574ec0da73f3d5e619960f4af08226b5b62f4594273fc
generated_at: 2026-12-14T11:52:54.484448+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/e2e/specs/keyboard.cy.ts

## Purpose
A Cypress end-to-end spec that checks the keyboard behaviour of the app shell, which an axe sweep can't check because axe reads the DOM and can't press keys. It covers skip-link order, focus after navigation, drawer, menu and dialog focus handling, and tooltip behaviour. It uses real keystrokes. It runs under the demo profile like the other specs in `ci.yml`.

## Key elements
- **`SHOWN_TOOLTIP`**: a selector for the active Vuetify tooltip (`.v-tooltip.v-overlay--active .v-overlay__content`). It is used instead of Cypress visibility because tooltip content is `pointer-events: none`, which Cypress reads as "covered" and therefore hidden.
- **`describe('keyboard')`**: `beforeEach` visits `/en` and calls `cy.restore()`. The cases are:
  - **Skip link**: it is the first focusable element in DOM order. Pressing Enter on it moves focus to the `data-main-content` region.
  - **Page change**: clicking the footer link to `/en/terms` moves focus to the main region and retitles the tab ("Terms of service — …"). The `route-announcer` live region says "Terms of service" and re-announces after back and forward.
  - **Drawer (phone viewport)**: opening it focuses its first entry and sets `aria-expanded`. Escape closes it and returns focus to the `aria-controls=app-drawer` button.
  - **First bar entry**: the second Tab after the skip link reaches the first `nav a`. It is named by its visible text with no `aria-label`, and no tooltip shows.
  - **Admin menu** (after `loginAs('admin')`) and **language switcher**: ArrowDown opens the menu and Escape closes it. Focus stays on the opener.
  - **Confirmation dialog** on `/en/users`: Tab wraps within the active overlay across four presses. Escape declines the dialog and leaves the list in place.

## Relationships
- Imports `applyViewport` from `tests/support/e2e/apply-viewport.ts`. It is called with `'phone'` in the drawer test so the hamburger drawer layout is shown.

## Notes
- It uses `cy.realPress()` rather than `.type('{tab}')` because dispatched key events don't move focus. `cypress-real-events` sends keys through the Chrome DevTools Protocol, so it works only in Chromium-family browsers.
- The skip-link test checks DOM order instead of pressing Tab from a fresh `cy.visit`, because the first real Tab lands on the runner's iframe boundary.
- Menu tests assert on end states (`aria-expanded`, focus inside `[role=menu]`) and call `cy.freezeAnimations()` in the admin test to avoid racing the transition. Escape only reaches the menu once Vuetify has moved focus into the overlay.
- The dialog test uses the users list because it always seeds more than one row, so its delete button reliably opens the shared `useConfirm` dialog.
- The `// requires-module: none` header marks the spec as needing no optional module.
