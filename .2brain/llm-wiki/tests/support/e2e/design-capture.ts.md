---
source: tests/support/e2e/design-capture.ts
source_sha256: 4978ba1507ec0be74f5848a69b15023f5c11741f5b2b7f6dffa56bb6eeab5175
context_sha256: 99353f7e379d1a212dbbfc4fbd09ea927d0d0d5ba4e5cdf951fa4584565df0dc
generated_at: 2026-12-29T06:16:28.409110+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/support/e2e/design-capture.ts

## Purpose
Defines the Cypress custom command `cy.captureDesign()`. It photographs the current page in viewport-sized pieces so a reviewer, human or AI, can read the result as PNGs next to the `.vue` source. The command records evidence and asserts nothing about the design. It hands the pieces to Node tasks that stitch and tile them. The module doc points to `docs/build/design-review.md` for how to read the output.

## Key elements
- `CaptureRequest` (exported interface): the identity of a shot. Its fields are `id` (from the capture matrix), `caseName`, `viewport` (`ViewportName`), `theme` (`light` or `dark`), `locale`, `role` (`anonymous` or an e2e persona) and `state` (`DesignShot['state']`).
- `Cypress.Chainable.captureDesign(request)`: a global type augmentation for the command. It never fails the test over the design itself. A piece of the wrong size does fail it, because a clamped shot would be reviewed as a crop.
- `Scroller` and `Measured`: internal shapes for what scrolls and what was measured before shooting. `Measured` holds the scroller (or `null` when the page can't scroll), the visible fixed elements (each with a handle), `stickyRepeats`, the input facts and the heading outline.
- `findScroller(win)`: picks the element that scrolls the page.
  - If a `.v-overlay--active` or an active temporary navigation drawer is open, it uses a viewport-filling scrollable descendant of that overlay, or returns `null`.
  - Otherwise it uses the document's scrolling element, or `null` if the page fits in the viewport.
- `measure(win)`: reads the page into a `Measured`.
  - It stamps `data-design-capture-fixed="<n>"` on each visible, on-screen fixed element.
  - It flags `stickyRepeats` when a sticky element sticks to the document rather than to its own scroller.
  - It collects the input and heading facts.
- `inputsOf` and `labelOf`: collect the form controls' label, type, `inputmode`, `autocomplete` and `enterkeyhint`. The label comes from `aria-label`, a `label[for]`, a `.v-input` label, `aria-labelledby` or the placeholder.
- `headingsOf`: the visible `h1`-`h3` outline with whitespace-normalized text.
- Helpers:
  - `describeElement` builds a short selector-like name (tag, id, `data-test`, first two classes).
  - `isVisible` checks for a box and for `display`, `visibility` and `opacity` not hiding the element.
  - `ownScroller` finds the nearest ancestor with `overflow-y` set to `auto` or `scroll`.
- `waitForVisibleImages`: a Cypress retry assertion that every on-screen `img` has finished loading.
- `hideNonBands(bandHandles, handles)`: injects a `<style data-testid="design-capture-hide">` that hides measured fixed elements that are not bands. A toast therefore appears only in the first piece.

## Relationships
- `scripts/e2e/shot-size.ts`: supplies `shotSizeProblem`, which checks each piece is the viewport's size.
- `scripts/e2e/viewports.ts`: supplies `VIEWPORTS` and the `ViewportName` type.
- `scripts/audit/design-manual/scripts/manifest.ts`: supplies the `DesignShot`, `InputFact` and `PageGeometry` types, which describe what is recorded.
- `scripts/audit/design-manual/scripts/capture-task.ts`: supplies the `RecordShotRequest` and `StitchRequest` types for the Node tasks that stitch and tile the pieces and record the shot.
- `scripts/audit/design-manual/scripts/bands.ts`: supplies `bandsOf`, `stepsFor` and the `FixedBox` type, which turn fixed elements into repeating bands and compute scroll steps.
- `scripts/audit/design-manual/scripts/capture-matrix.ts`: supplies `moduleOfSpec`.
- `tests/support/e2e/e2e.ts` and `src/modules/locales/tests/languages-list-actions.spec.ts`: neighbors in the graph. Their interactions aren't visible in the part of the file shown.

## Notes
- The command depends on Vuetify class names (`.v-overlay--active`, `.v-navigation-drawer--temporary`, `.v-input`, `.v-field`, `.v-label`).
- Fixed elements that are off screen are skipped. Examples are the skip link and a closed, translated drawer.
- The `theme` field is described as asserted by the caller. The command does not set it.
