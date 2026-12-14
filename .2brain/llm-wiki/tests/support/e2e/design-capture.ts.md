---
source: tests/support/e2e/design-capture.ts
source_sha256: 1c1ed048aaee4fd8ba50bfe6344b48a0abcd8942d14ad40bee4bfff3f9a990db
context_sha256: af7cd052bfb324f3f66d6f80a1f1c4aee3ecbc19cac13f3bcc8480aa1f086eda
generated_at: 2026-12-14T08:47:07.880677+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/support/e2e/design-capture.ts

## Purpose
Defines the Cypress custom command `cy.captureDesign()`, which photographs the current page in viewport-sized pieces so a reviewer (typically an AI that can read PNGs and `.vue` files but can't open a browser) can inspect the design. It is evidence-gathering, not assertion: it never fails over the design itself. It only fails if a captured piece is not the viewport's size. The Node-side tasks stitch and tile the pieces. Background reading is in `docs/understand/design-judgement.md`.

## Key elements
- **`CaptureRequest`** (exported interface): identity of a shot, with `id` (from the capture matrix), `caseName`, `viewport` (`ViewportName`), `theme` (`light`/`dark`, asserted by the caller), `locale`, `role` (`anonymous` or an e2e persona) and `state` (`DesignShot['state']`).
- **`cy.captureDesign(request)`**: declared via a `Cypress.Chainable` global augmentation. It photographs the page in viewport pieces, stitches them into tiles, and records the shot in the capture manifest.
- **`Scroller` / `Measured`** (internal types): `Measured` holds what is read from the DOM before shooting. That is the scroller (or null if the page can't scroll), visible fixed elements with a handle, whether sticky elements repeat, input facts, and the h1–h3 headings.
- **`findScroller(win)`**: picks what scrolls the page. If a viewport-filling active overlay exists (`.v-overlay--active` or an active temporary navigation drawer), it uses that overlay's inner scroller, or returns null (one piece) if none qualifies. Otherwise it uses the document's scrolling element, or null if the page fits in the viewport.
- **`measure(win)`**: scans the body for visible `fixed`/`sticky` elements. Sticky elements that are not inside their own scroller set `stickyRepeats`. On-screen fixed elements are stamped with `data-design-capture-fixed="<index>"` and recorded with selector, top, height and width. It also collects inputs and headings.
- **`inputsOf` / `labelOf`**: collect form-control facts (label, type, `inputmode`, `autocomplete`, `enterkeyhint`) that matter for phone keyboards. `labelOf` tries `aria-label`, then a `label[for]`/Vuetify label, then `placeholder`.
- **`headingsOf`**: the visible h1–h3 outline with whitespace-normalised text.
- **`describeElement`, `isVisible`, `ownScroller`**: helpers for naming elements, checking real visibility (box, display, visibility, opacity), and finding the nearest self-scrolling ancestor.
- **`waitForVisibleImages()`**: a Cypress retry assertion that waits until every on-screen `img` has finished loading.
- **`hideNonBands(bandHandles, handles)`**: injects a `<style data-testid="design-capture-hide">` that sets `visibility: hidden` on measured fixed elements that are not bands. This makes toasts and similar elements appear only in the first piece.
- A shot-one-piece helper follows `hideNonBands` in the file. Its body is not visible in the supplied excerpt.

## Relationships
- **`scripts/audit/design-manual/scripts/manifest.ts`**: supplies the types `DesignShot` (used for `state` and `headings`), `InputFact` and `PageGeometry`.
- **`scripts/audit/design-manual/scripts/capture-task.ts`**: supplies the `RecordShotRequest` and `StitchRequest` types for the Node tasks that stitch/tile the pieces and record the shot. The header names this file as the Node side of the flow.
- **`scripts/audit/design-manual/scripts/bands.ts`**: provides `bandsOf`, `stepsFor` and the `FixedBox` type. Fixed boxes are measured here, and bands decide which fixed elements stay visible after the first piece.
- **`scripts/audit/design-manual/scripts/capture-matrix.ts`**: provides `moduleOfSpec`. The `id` in `CaptureRequest` is the stable id from the capture matrix.
- **`scripts/e2e/shot-size.ts`**: provides `shotSizeProblem`, used to verify each piece is the viewport's size.
- **`scripts/e2e/viewports.ts`**: provides `VIEWPORTS` and the `ViewportName` type.
- **`tests/support/e2e/e2e.ts`**: a neighbor in the dependency graph. The excerpt shows no direct interaction.

## Notes
- A clamped or wrong-sized piece would be reviewed as a crop, so that case deliberately fails the test, unlike design problems.
- Fixed elements are hidden by the stamped attribute, not by selector, since selectors from `describeElement` are for description only.
- Off-screen fixed elements (such as the skip link or a closed temporary drawer) are ignored during measurement.
- Sticky elements inside their own scroll area are treated as non-repeating.
