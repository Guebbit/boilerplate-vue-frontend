---
source: tests/support/e2e/touch.ts
generated_at: 2026-12-14T12:01:14.598313+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/support/e2e/touch.ts

## Purpose
Typed Cypress commands that emulate a touch screen. Headless Chromium has no touch screen, so a phone-sized viewport still lays out for a mouse. This file switches touch emulation on through a Chrome DevTools Protocol call (`Emulation.setTouchEmulationEnabled`). That makes `(hover: none)`, `(pointer: coarse)` and `ontouchstart` behave as on a phone, so Vuetify's touch-only CSS applies. Per its docs, `applyViewport` enables it for viewports marked `touch`, so specs rarely call it directly.

## Key elements
- **`enableTouch()`**: Throws outside the Chromium family. Sends `enabled: true, maxTouchPoints: 5`, sets the module-level `emulating` flag, then asserts that `(pointer: coarse)` matches on the top window. Some emulation calls answer OK and change nothing, so this assertion is the check that the switch took.
- **`resetTouch()`**: A no-op unless this spec enabled touch. Otherwise it sends `enabled: false` on its own, because adding `maxTouchPoints: 0` throws. It then asserts the pointer is no longer coarse.
- **`shouldBeTappable()`**: Scrolls the subject to the centre of the viewport and asserts it is visible. For button, input, select and textarea subjects it also asserts the element is not disabled. Finally it hit-tests the element's centre with `elementFromPoint` and throws, naming the covering element, if anything else is on top.
- **`tap()`**: Declared as `shouldBeTappable()` followed by `realTouch`. Its implementation is beyond the part of the file shown here.
- **`checkTouchReachable(context)`**: Scans the page for things a finger cannot reach, such as a control a hover reveals, data only a `title` holds, or a tooltip on a non-control. It records every finding to `reports/touch/<spec>.json` and fails on the gated kinds. The record is sent through the `recordTouchFindings` task. Its implementation is beyond the part of the file shown here.
- **`collectTouchProbes(win)`** (exported): Reads the page into `TouchProbe[]` records for the classifier. Each record covers a control, a titled element, or a tooltip target. Fields include opacity, visibility, clipping, accessible name and selector description. Iframes, `abbr` elements and SVG content are skipped.
- **Selectors and helpers**: `CONTROL_SELECTOR` and `PROBED_SELECTOR` define what counts as a control or probe target. `describeElement`, `effectiveOpacity`, `isInteractive`, `sendTouchEmulation`, `pointerIsCoarse` and `browserLabel` support the commands above.
- **`settled(subject)`**: Waits until the subject's box has not moved for `STABLE_FRAMES` (2) animation frames. It re-measures up to `SETTLE_ATTEMPTS` (20) times, using `sameBox`.
- **Global typing**: Augments `Cypress.Chainable` with the five commands.

## Relationships
- **`scripts/e2e/touch-findings.ts`**: Provides `classifyTouchProbes`, `gatedFindings` and the `TouchProbe` type. `collectTouchProbes` produces the records the classifier consumes.
- **`tests/support/e2e/touch-task.ts`**: Provides the `TouchRecordRequest` type. The task name `recordTouchFindings` is shared with the task registered elsewhere (per the code comment, in `cypress.config.ts`).
- **`tests/support/e2e/commands.ts`**: Provides `waitForTransitions`, imported here.
- **`tests/support/stub.ts`**: Provides `asStub`, which wraps each command implementation to satisfy Cypress's command typing.
- **`tests/e2e/specs/touch.cy.ts`**: The spec that exercises these commands. `collectTouchProbes` is exported so the shell spec can run it on a page it has doctored.
- **`tests/support/e2e/e2e.ts`**: Per the module doc, a root `afterEach` there resets touch emulation. That hook is not visible in this file.
- **`src/ui/organisms/FormCard.vue`**: No interaction is visible in the shown portion.

## Notes
- Emulation leaks into the next test of the same spec, so `resetTouch` must run after each test.
- `setEmulatedMedia` for hover and pointer, and `setDeviceMetricsOverride`, are silent no-ops in the measured browsers (Electron 37, Chromium 154), so they are not used.
- `shouldBeTappable` scrolls to the centre rather than the top. Top alignment would put the element under the sticky app bar, where the hit test would report it as covered.
- `settled` exists because `realTouch` does not wait for an element to stop moving the way Cypress's `.click()` does. A late-arriving icon could otherwise send the finger to a neighbouring element.
