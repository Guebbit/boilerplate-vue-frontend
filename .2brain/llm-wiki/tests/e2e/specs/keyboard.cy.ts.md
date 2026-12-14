---
source: tests/e2e/specs/keyboard.cy.ts
source_sha256: 1481d76c5fb617f2b9816c219a91b4bc87d22042ed3872c2e2e656a83a9456c5
context_sha256: 69d719a4084c9d96dae574ec0da73f3d5e619960f4af08226b5b62f4594273fc
generated_at: 2026-12-14T08:44:20.435975+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/e2e/specs/keyboard.cy.ts

## Purpose
A Cypress end-to-end spec that tests the keyboard behaviour of the app shell, which an axe accessibility sweep can't check because it reads static markup and can't press keys. It checks skip-link order, focus after navigation, drawer focus handling, menu keys, and dialog focus trapping. It runs under the demo profile like the other specs in `ci.yml`.

## Key elements
- `SHOWN_TOOLTIP` — selector for the visible Vuetify tooltip (`.v-tooltip.v-overlay--active .v-overlay__content`). It uses the active class instead of Cypress visibility, because tooltip content is `pointer-events: none` and Cypress would read it as covered.
- `describe('keyboard')` — `beforeEach` visits `/en` and calls `cy.restore()`. It contains six cases:
  - **Skip link**: it is the first focusable element in DOM order, and activating it with Enter focuses the `data-main-content` region.
  - **Page change**: clicking `nav-login-link` goes to `/en/login`, focus moves to the main region, the title becomes `Enter the admin key — …`, and the `route-announcer` live region says `Enter the admin key`. After back and forward, the announcer is cleared and then re-set, so a repeat is still announced.
  - **Drawer (phone viewport)**: opening it via `[aria-controls=app-drawer]` sets `aria-expanded` and moves focus to the first entry. Escape closes it and returns focus to the hamburger.
  - **Bar entries**: the second Tab after the skip link reaches the first `nav a`. It has no `aria-label`, has non-empty visible text, and shows no tooltip.
  - **Language switcher**: ArrowDown opens the menu and sets `aria-expanded=true`. Escape closes it and focus stays on the switcher.
  - **Confirmation dialog**: logged in as admin, the delete button on `/en/notes` opens the dialog. Four Tab presses keep focus inside `.v-overlay--active`, and Escape declines the dialog without deleting the row.

## Relationships
- Imports `applyViewport` from `tests/support/e2e/apply-viewport.ts` and calls `applyViewport('phone')` in the drawer test to get the mobile layout where the hamburger and drawer appear.

## Notes
- It uses `cy.realPress()` because a Tab key event dispatched by Cypress doesn't move focus. `cypress-real-events` sends the key through the Chrome DevTools Protocol, so it works only in Chromium-family browsers.
- The skip-link test checks DOM order rather than pressing Tab from a fresh visit. That first Tab would land on the runner's iframe boundary.
- The tab-order test assumes the hamburger is hidden at the default viewport, so Tab goes skip link, then logo, then first nav entry.
- The dialog test says which note row it opens doesn't matter, since the dialog is always declined.
- Custom commands `cy.restore()` and `cy.loginAs('admin')` are used but not defined in this file.
- The header comment lists the app components whose keyboard behaviour these tests guard (the layout, router `afterEach`, drawer, nav buttons and menus, language switcher, dialog host, and products list chip).
