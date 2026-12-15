---
source: tests/support/e2e/design-capture.ts
source_sha256: 1c1ed048aaee4fd8ba50bfe6344b48a0abcd8942d14ad40bee4bfff3f9a990db
context_sha256: 99353f7e379d1a212dbbfc4fbd09ea927d0d0d5ba4e5cdf951fa4584565df0dc
generated_at: 2026-12-14T11:56:27.714251+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/support/e2e/design-capture.ts

## Purpose
Defines the Cypress custom command `cy.captureDesign()`. It photographs the current page in viewport-sized pieces so a reviewer, human or AI, can read the result as PNGs. The module comment says capture is evidence, not a test: it asserts nothing about the design. The one exception is a piece of the wrong size, which fails the test. The Node-side tasks in `capture-task.ts` stitch and tile the pieces. The flow is: freeze the page, measure it, scroll and shoot it piece by piece, check each piece's size, read what a picture can't show, then hand the pieces to Node.

## Key elements
- `CaptureRequest` (exported interface): the identity of a shot. Fields are `id` (stable id from the capture matrix), `caseName`, `viewport` (`ViewportName`), `theme` (`light` or `dark`), `locale`, `role` (`anonymous` or an e2e persona) and `state` (`DesignShot['state']`).
- `Cypress.Chainable.captureDesign(request)`: the global type augmentation for the command. It records the shot in the capture manifest.
- `Scroller` and `Measured` (internal interfaces): `Scroller` is the element that scrolls the page, with its scroll and client sizes. `Measured` is everything read from the DOM before the first piece is shot: scroller, fixed elements with handles, `stickyRepeats`, input facts and headings.
- `FIXED_ATTRIBUTE` (`data-design-capture-fixed`): the attribute stamped on visible fixed elements so they can be hidden by name.
- `describeElement`: builds a short selector-like name from tag, id, `data-test` and the first two classes.
- `isVisible`: false for zero-size boxes, `display: none`, `visibility: hidden` and `opacity: 0`.
- `ownScroller`: finds the nearest ancestor with `overflow-y` set to `auto` or `scroll`.
- `findScroller`:
  - If a `.v-overlay--active` or an active temporary navigation drawer is open, it uses a viewport-filling scrolling descendant of the overlay. If there is none, it returns `null`.
  - Otherwise it uses the document's scrolling element, or `null` if the page doesn't overflow the viewport.
- `labelOf`, `inputsOf`: collect the keyboard-relevant attributes of visible form controls (label, type, `inputmode`, `autocomplete`, `enterkeyhint`). Controls inside `.v-field` are included even when not visible.
- `headingsOf`: the visible `h1`–`h3` outline in document order, with whitespace collapsed.
- `measure`: gathers a `Measured` for the page. It stamps `FIXED_ATTRIBUTE` on every on-screen fixed element and notes whether any sticky element is attached to the document, because those repeat across pieces.
- `waitForVisibleImages`: retries until every on-screen `<img>` has finished loading.
- `hideNonBands`: injects a `<style>` (`data-testid="design-capture-hide"`) that sets `visibility: hidden` on the measured fixed elements that are not bands. A toast therefore shows only in the first piece.
- A per-piece shooting helper follows `hideNonBands`. The excerpt cuts off before its body, so this page doesn't describe it.

## Relationships
- Imports `shotSizeProblem` from `scripts/e2e/shot-size` to check each piece's size.
- Imports `VIEWPORTS` and the `ViewportName` type from `scripts/e2e/viewports`.
- Imports the types `DesignShot`, `InputFact` and `PageGeometry` from `design-manual/scripts/manifest`.
- Imports the types `RecordShotRequest` and `StitchRequest` from `design-manual/scripts/capture-task`. That file holds the Node tasks that stitch and tile the pieces.
- Imports `bandsOf`, `stepsFor` and the `FixedBox` type from `design-manual/scripts/bands`. These decide which fixed elements are bands and how the page is stepped.
- Imports `moduleOfSpec` from `design-manual/scripts/capture-matrix`.
- `tests/support/e2e/e2e.ts` and `src/modules/locales/tests/languages-list-actions.spec.ts` are graph neighbors. This excerpt doesn't show how they interact with this file.

## Notes
- Overlay handling follows what blocks the page. A fullscreen dialog scrolls inside itself, so its scroller is used. Any other overlay, such as a menu or an open drawer, makes the page a single piece.
- Fixed elements that are off screen are skipped, for example the skip link or a closed temporary drawer that is translated away. Sticky elements inside their own scroll area are not counted as repeating.
- The `/// <reference types="cypress" />` directive and the `declare global` block give the command its typing. An ESLint disable comment covers the Cypress namespace merge.
- The reading guide is `docs/understand/design-judgement.md`.
