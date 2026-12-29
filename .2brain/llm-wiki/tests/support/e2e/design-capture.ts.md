---
source: tests/support/e2e/design-capture.ts
source_sha256: 4978ba1507ec0be74f5848a69b15023f5c11741f5b2b7f6dffa56bb6eeab5175
context_sha256: af7cd052bfb324f3f66d6f80a1f1c4aee3ecbc19cac13f3bcc8480aa1f086eda
generated_at: 2026-12-29T05:14:38.177167+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/support/e2e/design-capture.ts

## Purpose
Defines the Cypress custom command `cy.captureDesign()`. It photographs a page in viewport-sized pieces so a reviewer, human or AI, can read the result as PNGs. The command only gathers evidence and never asserts on the design. Node tasks in `capture-task.ts` stitch and tile the pieces afterwards. The module doc says the flow is: freeze the page, measure it, scroll and shoot it in pieces, check each piece is the viewport's size, read what a picture cannot show, then hand the pieces to Node. It points to `docs/build/design-review.md` for reading the output.

## Key elements
- `CaptureRequest` (exported interface): the identity of a shot. Its fields are `id` from the capture matrix, `caseName`, `viewport` (a `ViewportName`), `theme` (`light` or `dark`), `locale`, `role` (`anonymous` or an e2e persona) and `state`.
- `Cypress.Chainable.captureDesign(request)`: the global type augmentation for the command. It stitches the pieces into tiles and records the shot in the capture manifest. A piece of the wrong size fails the test, because a clamped shot would be reviewed as a crop.
- `Scroller` and `Measured` (internal interfaces): `Measured` holds the scroller, the visible fixed elements (each with a handle), whether a sticky element repeats across pieces, the input facts and the heading outline.
- `FIXED_ATTRIBUTE` (`data-design-capture-fixed`): stamped on each visible fixed element so it can be hidden by name later.
- `describeElement`: builds a short selector-like name from the tag, id, `data-test` and first two classes.
- `isVisible`: false for zero-size boxes, `display: none`, `visibility: hidden` and `opacity: 0`.
- `ownScroller`: finds the nearest ancestor that scrolls on its own (`overflow-y` of auto or scroll).
- `findScroller`: picks what scrolls the page. If a fullscreen active `.v-overlay` or temporary navigation drawer is open, it returns that overlay's inner scroller. If an overlay is open but nothing in it scrolls, it returns null. Otherwise it returns the document scroller, or null when the page fits in the viewport.
- `labelOf`, `inputsOf`: collect form-control facts (label, type, `inputmode`, `autocomplete`, `enterkeyhint`) for phone-keyboard review.
- `headingsOf`: the visible `h1`–`h3` outline with whitespace normalised.
- `measure`: reads the page into a `Measured`. It stamps the fixed elements that are on screen and notes whether sticky elements outside their own scroll area repeat.
- `waitForVisibleImages`: retries until every on-screen `img` has finished loading.
- `hideNonBands`: injects a `<style>` tag (`data-testid="design-capture-hide"`) that hides measured fixed elements that are not bands, so they show only in the first piece.

The visible part of the file ends partway through `hideNonBands`. The code that scrolls, shoots, checks sizes and registers the command is not shown here.

## Relationships
- `scripts/e2e/shot-size.ts`: supplies `shotSizeProblem`, the check that a piece matches the viewport's size.
- `scripts/e2e/viewports.ts`: supplies `VIEWPORTS` and the `ViewportName` type used in `CaptureRequest`.
- `scripts/audit/design-manual/scripts/manifest.ts`: supplies the types `DesignShot`, `InputFact` and `PageGeometry` for the manifest records.
- `scripts/audit/design-manual/scripts/capture-task.ts`: supplies the request types `RecordShotRequest` and `StitchRequest` for the Node tasks that stitch and tile the pieces and record the shot.
- `scripts/audit/design-manual/scripts/bands.ts`: supplies `bandsOf`, `stepsFor` and the `FixedBox` type. These classify fixed elements as bands and plan the scroll steps.
- `scripts/audit/design-manual/scripts/capture-matrix.ts`: supplies `moduleOfSpec`. The `id` in `CaptureRequest` comes from this matrix.
- `tests/support/e2e/e2e.ts`: a graph neighbor. The visible portion shows no direct interaction.

## Notes
- Fixed and sticky elements are handled differently. Fixed elements that are on screen are stamped, and any that are not bands are hidden after the first piece. Sticky elements are only noted, through `stickyRepeats`.
- Fixed elements that are off screen are skipped. A skip link that is off screen until focused is one example, and a closed temporary drawer translated off screen is another.
- The file uses Vuetify class names (`.v-overlay--active`, `.v-navigation-drawer--temporary`, `.v-input`, `.v-field`, `.v-label`) to detect overlays and labels.
- The theme is "asserted by the caller". `captureDesign` only records it.
