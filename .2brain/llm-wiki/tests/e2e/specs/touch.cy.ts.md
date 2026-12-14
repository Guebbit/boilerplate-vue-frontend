---
source: tests/e2e/specs/touch.cy.ts
source_sha256: 234708a7f63e5143a774b0d19955ace8885766512118f245ee58d324b7d20ca2
context_sha256: 805382410eb0a95cd7b86d20aa63cbad3b24f630b3d2defab2d4182c35e662ab
generated_at: 2026-12-14T08:45:21.072603+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/e2e/specs/touch.cy.ts

## Purpose
Cypress end-to-end spec for the shell's touch contract: behaviour a finger can trigger that the keyboard spec cannot verify. Headless Chromium has no touch screen, so `applyViewport` enables CDP touch emulation for phone and tablet sizes. This flips `(hover: none)`, `(pointer: coarse)` and `ontouchstart`, and with them Vuetify's touch-only paths. The tests use real taps and swipes via `cypress-real-events`. It runs under the demo profile, like the other specs in `ci.yml`.

## Key elements
- `SHOWN_TOOLTIP`: selector for a visible Vuetify tooltip (`.v-tooltip.v-overlay--active .v-overlay__content`).
- `FIRST_MENU_ENTRY`: selector for the first `menuitem` in the active overlay.
- `mediaMatches(query)`: helper that evaluates `matchMedia` in the app's window.
- `describe('on a desktop')`: asserts `(hover: hover)` and `(pointer: fine)`.
- `describe('on a phone')`:
  - Checks the emulated-touch media queries, `ontouchstart` and `maxTouchPoints === 5`.
  - Checks the next test starts without touch (the reset worked).
  - Taps `[aria-controls=app-drawer]` to open the drawer, checks every drawer link and button with `shouldBeTappable()`, then closes it by touching the scrim at `x: 10, y: 300`.
  - Opens the drawer by a right-edge swipe (`realSwipe('toLeft')`) starting 10 px inside `documentElement.clientWidth`.
- `describe('menus and tooltips')`:
  - Taps `user-menu` as `admin` at phone and tablet sizes. It checks the first entry is tappable and that no visible tooltip's bounding box overlaps it.
  - Switches the language to Italian by tapping `language-switcher` and then `language-option-it` at tablet width, and checks `html[lang=it]`.
- `describe('the scan')`: at `phone-small`, injects a hidden-by-opacity button and a `title`-only truncated-data span. It expects `hidden-control` and `title-only-data` findings, then expects no gated findings once the injected elements are removed.

## Relationships
- `scripts/e2e/touch-findings.ts`: provides `classifyTouchProbes` and `gatedFindings`, which the scan test uses to turn probes into findings.
- `tests/support/e2e/touch.ts`: provides `collectTouchProbes(win)`, which gathers the probes from the page. The custom commands `.tap()` and `.shouldBeTappable()` appear to come from this support layer, but the import list does not confirm it.
- `tests/support/e2e/apply-viewport.ts`: provides `applyViewport(...)`, used with the viewports `desktop`, `phone`, `phone-small` and `tablet`.

## Notes
- Touch `describe` blocks come after the desktop one on purpose. In live Chromium, a test that follows a touch test in the same spec loses its mouse, because the reset falls back to "no pointer".
- Ordering with `applyViewport` matters. The phone test calls it before `cy.visit`, because `ontouchstart` exists only on a document loaded under emulation. Other tests call it after the visit.
- The swipe test measures `clientWidth`, not the window width. Vuetify opens the `location="end"` drawer only for swipes starting within 25 px of the right edge of the document, and a classic scrollbar makes the document narrower.
- The tooltip check compares rectangles rather than hit-testing, because tooltip content has `pointer-events: none`.
- The admin menu is only tested at phone and tablet sizes. The test comment says the phone bar has no room for it and the drawer lists the same pages.
