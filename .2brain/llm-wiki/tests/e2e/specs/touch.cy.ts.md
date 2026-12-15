---
source: tests/e2e/specs/touch.cy.ts
source_sha256: a4f63dad473059d23b54192076dade085f6e741977ba476cedded4e9b1658786
context_sha256: 805382410eb0a95cd7b86d20aa63cbad3b24f630b3d2defab2d4182c35e662ab
generated_at: 2026-12-14T11:54:11.821803+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/e2e/specs/touch.cy.ts

## Purpose
A Cypress end-to-end spec for the shell's touch behavior, which the keyboard spec can't cover. Headless Chromium has no touch screen, so `applyViewport` turns on CDP touch emulation for the phone and tablet sizes. That flips `(hover: none)`, `(pointer: coarse)` and `ontouchstart`, and with them Vuetify's touch-only code paths. The tests then perform real taps and swipes (`cypress-real-events`) and check what a user would see. It runs under the demo profile, like the other specs in `ci.yml`.

## Key elements
- **`SHOWN_TOOLTIP`**: selector for a visible Vuetify tooltip, `.v-tooltip.v-overlay--active .v-overlay__content`.
- **`FIRST_MENU_ENTRY`**: selector for the first `[role=menuitem]` in the active overlay.
- **`mediaMatches(query)`**: a helper that runs `matchMedia(query).matches` in the app window.
- **`before`**: calls `cy.restore()`, so the backend's remembered authenticator step doesn't cause a replay refusal on the first code.
- **`on a desktop`**: asserts `(hover: hover)` and `(pointer: fine)` match.
- **`on a phone`**:
  - Asserts hover is none, any-hover is false, the pointer is coarse, `ontouchstart` exists and `maxTouchPoints` is 5.
  - Asserts the next test starts without touch, which shows the reset worked.
  - Opens `#app-drawer` by tapping `[aria-controls=app-drawer]`, checks every entry with `shouldBeTappable()`, then closes it with `realTouch` on the scrim's free left edge.
  - Opens the drawer with a `realSwipe('toLeft')` from the right edge. The start x is `documentElement.clientWidth - 10`, so a classic scrollbar doesn't swallow the touch.
- **`menus and tooltips`**:
  - Runs a parametrized loop over phone/user, tablet/user and tablet/admin.
  - Each case logs in with `cy.loginAs(role)`, taps `[data-test=<menu>]` and asserts the first entry is tappable. It then compares bounding rectangles to confirm no shown tooltip overlaps that entry.
  - Switches the language to `it` by tapping the language switcher and the `it` option at tablet width, then checks `<html lang="it">`.
- **`the scan`**: at `phone-small`, injects a zero-opacity button (`#touch-probe-hidden`) and a span whose `title` holds cut-off data (`#touch-probe-cut`). It asserts the findings include `hidden-control` and `title-only-data`. It then removes both elements and asserts the gated findings are empty.

## Relationships
- `scripts/e2e/touch-findings.ts`: provides `classifyTouchProbes` and `gatedFindings`, which turn probes into findings. The scan test uses them to check the detection logic and that the live shell is clean.
- `tests/support/e2e/touch.ts`: provides `collectTouchProbes(win)`, which gathers the probe data from the page.
- `tests/support/e2e/apply-viewport.ts`: provides `applyViewport(name)`, which sets the viewport size and enables touch emulation. The names used here are `desktop`, `phone`, `phone-small` and `tablet`.

## Notes
- Describe order matters. The touch describes come after the desktop one on purpose. In live Chromium, a test that follows a touch test in the same spec loses its mouse, because the reset falls back to "no pointer".
- Ordering of `applyViewport` and `cy.visit` varies on purpose. In the phone media-query test, `applyViewport` comes before the visit, because `ontouchstart` only exists on a document loaded under emulation. In the menu tests, `cy.loginAs` and `cy.visit` come first and the viewport is applied afterwards.
- The administration menu is not tested on a phone. Below `sm` the bar has no room for it, and the drawer lists the same pages.
- The tooltip check compares rectangles instead of doing a hit test, because tooltip content has `pointer-events: none`.
- The drawer is `location="end"`. Vuetify opens it for a swipe that starts within 25 px of the document's right edge.
