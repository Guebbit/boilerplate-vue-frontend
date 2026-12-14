---
source: tests/support/e2e/touch.ts
source_sha256: cf2a05814883b5d5d7a4dc328999fd4b64e96bb3b44fb4de5064340028362b39
context_sha256: 344686d150aba653188c511e403b545a11cdc40e56ede17f0de563c150b65a6c
generated_at: 2026-12-14T08:50:04.260430+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/support/e2e/touch.ts

## Purpose
Touch emulation for Cypress e2e specs, exposed as typed custom commands. Headless Chromium has no touch screen, so a phone-sized viewport alone still lays out for a mouse. This file uses a Chrome DevTools Protocol call (`Emulation.setTouchEmulationEnabled`) to flip `(hover: none)`, `(pointer: coarse)` and `ontouchstart` so Vuetify's touch-only CSS applies. `applyViewport` enables it for viewports marked `touch`, so specs rarely call it directly.

## Key elements
- `Cypress.Chainable` augmentation (global): declares the commands `enableTouch`, `resetTouch`, `shouldBeTappable`, `tap` and `checkTouchReachable`.
- `enableTouch`: throws on non-Chromium browsers. Sends `{ enabled: true, maxTouchPoints: 5 }` over `Cypress.automation('remote:debugger:protocol', ...)`, sets the module flag `emulating`, then asserts `(pointer: coarse)` matches on the top window.
- `resetTouch`: no-op unless this spec enabled touch. Otherwise sends `{ enabled: false }` and asserts the pointer is no longer coarse.
- `shouldBeTappable`: scrolls the subject to the centre, asserts it is visible and, for form controls, not disabled. It then hit-tests the centre point with `elementFromPoint` and throws naming the covering element if the subject isn't topmost.
- `tap`: declared as `shouldBeTappable` followed by `realTouch`. Its implementation is not visible in the part of the file shown here.
- `checkTouchReachable(context)`: declared as scanning for what a finger can't reach, recording findings to `reports/touch/<spec>.json` and failing on gated kinds. Its implementation is not visible in the part of the file shown here.
- `collectTouchProbes(win)` (exported): reads the page into `TouchProbe[]` records for the classifier. It covers controls, `[title]` elements and tooltip targets, and skips `iframe`, `abbr` and SVG content. Each record holds the selector description, interactivity, effective opacity, visibility, clipping, accessible name and tooltip linkage.
- Internal helpers: `sendTouchEmulation`, `pointerIsCoarse`, `browserLabel`, `describeElement`, `effectiveOpacity`, `isInteractive`, and `settled`, which waits until the element's box is unchanged for `STABLE_FRAMES` (2) animation frames, with up to `SETTLE_ATTEMPTS` (20) re-measures.
- Constants: `TOUCH_REPORT_TASK` (`'recordTouchFindings'`), `CONTROL_SELECTOR`, `PROBED_SELECTOR`.

## Relationships
- `scripts/e2e/touch-findings.ts`: supplies `classifyTouchProbes`, `gatedFindings` and the `TouchProbe` type. `collectTouchProbes` produces the probe records that classifier consumes.
- `tests/support/e2e/touch-task.ts`: supplies the `TouchRecordRequest` type. `TOUCH_REPORT_TASK` is documented as sharing its name with the `recordTouchFindings` task.
- `tests/support/e2e/commands.ts`: supplies `waitForTransitions`.
- `tests/support/stub.ts`: supplies `asStub`, which types the command implementations.
- `tests/e2e/specs/touch.cy.ts`: the shell spec. `collectTouchProbes` is exported so it can run on a page the spec has just doctored.
- `tests/support/e2e/e2e.ts`: the support entry point. This file's own comments state that a root `afterEach` resets touch, and that `applyViewport` is what turns it on.
- `src/ui/organisms/FormCard.vue`: no interaction is visible in the shown part of the file.

## Notes
- The CDP switch leaks into the next test of the same spec, so a root `afterEach` must call `resetTouch`.
- `{ enabled: false, maxTouchPoints: 0 }` throws, so reset sends `enabled: false` alone.
- `setEmulatedMedia` and `setDeviceMetricsOverride` are silent no-ops in the measured browsers (Electron 37, Chromium 154) and are not used. `enableTouch` re-checks `(pointer: coarse)` because an emulation call can answer OK and change nothing.
- `shouldBeTappable` scrolls the element to the centre rather than the top, since a top-aligned element would sit under the sticky app bar and correctly register as covered.
- `settled` exists because `realTouch`, unlike Cypress `.click()`, does not wait for an element to stop moving. A late-arriving icon can re-flow a bar and send the finger to a neighbour.
- `emulating` is module-level state tracking whether this spec has turned touch on.
