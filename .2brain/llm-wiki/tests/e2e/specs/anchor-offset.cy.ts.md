---
source: tests/e2e/specs/anchor-offset.cy.ts
source_sha256: 6794497ad5ea10a24078e0f4afdd2ab242904a0e491741b30184860f532f5e99
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-14T11:42:56.363995+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/e2e/specs/anchor-offset.cy.ts

## Purpose
A Cypress end-to-end spec that checks a hash link scrolls its target to just below the sticky app bar instead of under it. Vue Router scrolls the target to the top of the viewport unless `scrollBehavior` adds an offset. jsdom has no layout, so this can only be tested in a real browser.

## Key elements
- `TOLERANCE` (2px): slack for sub-pixel rounding, not a layout allowance.
- `STILL_FRAMES` (10): the number of consecutive animation frames the scroll position must hold before the page counts as settled.
- `describe('an anchor link')` with one test, `lands its target just below the app bar`. Its `beforeEach` visits `/en` and calls `cy.restore()`.
- The test runs these steps:
  1. **Set up the page.** It appends a 3000px spacer, an `<h2 id="anchor-probe">`, and a second 3000px spacer to `#home-page`. The spacers let the page scroll the target all the way to the top.
  2. **Trigger the router.** It calls `history.pushState(null, '', '#anchor-probe')` and then dispatches a `popstate` event. This moves the URL without scrolling, so the router's own scroll is what gets tested.
  3. **Wait for the scroll.** It asserts `scrollY > 100`, which shows the smooth scroll has started. A `Cypress.Promise` then polls `requestAnimationFrame` until `scrollY` is unchanged for `STILL_FRAMES` frames.
  4. **Assert the position.** The target's `getBoundingClientRect().top` must be at least the app bar's bottom minus `TOLERANCE`. It must also be at most the bar's bottom plus 40px.

## Relationships
No graph neighbors. The spec depends on things it does not define: the running app at `/en`, with its `#home-page` and app bar elements, and a `restore` custom Cypress command.

## Notes
- The header comment `// requires-module: none` marks the spec as needing no extra module.
- The test does not set `location.hash`. The browser would then jump to the fragment itself and honour `scroll-padding-top`, so the router's scroll would never be exercised.
- The test waits for the scroll to settle before asserting. A check made mid-glide could pass by chance.
