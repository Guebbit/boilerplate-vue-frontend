---
source: tests/e2e/specs/anchor-offset.cy.ts
source_sha256: 6794497ad5ea10a24078e0f4afdd2ab242904a0e491741b30184860f532f5e99
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-14T08:43:39.980187+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/e2e/specs/anchor-offset.cy.ts

## Purpose
A Cypress end-to-end spec checking that following a hash link scrolls its target to just *below* the sticky app bar rather than hiding it underneath. Vue Router scrolls to the viewport top unless `scrollBehavior` adds an offset. jsdom has no layout, so this can only be verified in a real browser. The file header declares `requires-module: none`.

## Key elements
- `TOLERANCE` (2): pixel slack for sub-pixel rounding only.
- `STILL_FRAMES` (10): number of consecutive animation frames the scroll position must hold before the page counts as settled.
- `describe('an anchor link')`: `beforeEach` visits `/en` and calls `cy.restore()`.
- Test `lands its target just below the app bar`:
  1. Injects into `#home-page` a 3000px spacer, an `<h2 id="anchor-probe">`, and another 3000px spacer. The tall spacers let the page scroll the target fully to the top.
  2. Calls `history.pushState(null, '', '#anchor-probe')`, then dispatches a `popstate` event so the router performs its own scroll.
  3. Asserts `scrollY` is above 100 (the smooth scroll has started), then waits via a `requestAnimationFrame` loop until `scrollY` is unchanged for `STILL_FRAMES` frames.
  4. Reads the bottom of the app bar element and asserts the target's top is at least `barBottom - TOLERANCE` and at most `barBottom + 40`.

## Relationships
No graph neighbors; the file has no tracked dependencies in the graph. It runs against the live app in a browser (route `/en`) and does not import any other module.

## Notes
- `location.hash = …` is deliberately avoided. The browser would jump to the fragment itself, honouring `scroll-padding-top`, so the router's scroll would not be what gets tested. `pushState` plus a manual `popstate` triggers only the router.
- Waiting for the scroll to settle avoids an assertion running mid-glide that could pass by chance.
- The upper bound of 40px is a fixed allowance for how far below the bar the target may sit.
