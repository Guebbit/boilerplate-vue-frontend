---
source: tests/support/e2e/visual-sweep.ts
source_sha256: 90b5c4ce7c0a822fd9ee7beb9d7318e32c400bb29227c9b168e910e64a166296
context_sha256: 629acadee3863d3e501a37a278ac4408154bdbafbcda393d4fa5cca93df67b4c
generated_at: 2026-12-14T12:01:37.457054+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/support/e2e/visual-sweep.ts

## Purpose
Provides `sweepVisual`, a shared helper that runs a visual-regression sweep (via `cy.compareSnapshot()`) over a list of screens at one authentication level. Each module's visual spec imports it, so the module owns its screens and its baselines, which live in a `__snapshots__` folder beside the spec. The file itself names no domain and must stay that way, because a screen list here would rebuild the coupling the split removed. It also freezes or settles everything that varies between runs, so screenshots don't fail for spurious reasons.

## Key elements
- **`sweepVisual(label, screens, role?)`**: the exported entry point. It opens a `describe("visual regression — <label>")` block. Its `beforeEach` runs `cy.visit('/en')`, then `cy.restore()`, then `cy.loginAs(role)` if a role is given. Each screen becomes one `it` per viewport, named `<name>.<viewport>[.dark] matches its baseline`. The test body is cut off in the source I was given, so this page doesn't describe it.
- **`VisualSweepCase`**: the object form of a screen.
  - `name`: the baseline filename.
  - `route`: a `SweepRoute`, either a path or a lookup resolved later.
  - `readySelector`: the selector to wait for before photographing.
  - `prepare?`: Cypress steps that put the page in the state to photograph.
  - `viewports?`: defaults to `['desktop']`.
  - `theme?: 'dark'`.
  - `scrollTo?`: an element to scroll to just under the app bar.
  - `redact?`: selectors whose text is replaced with the fixed placeholder `"redacted"`. They are replaced rather than hidden so column sizing doesn't shift.
  - `redactIfPresent?`: the same, but tolerates no matches, for lists that may be empty.
- **`VisualSweepEntry`**: either a `[name, route, readySelector]` tuple or a `VisualSweepCase`. `toCase` normalizes both with a `'name' in entry` check.
- **`reduceMotion`**: emulates `prefers-reduced-motion: reduce` through the Chrome DevTools Protocol, then asserts with `matchMedia` that it took effect.
- **`titleSettled`**: waits via `requestAnimationFrame` until the `h1` top position has held still for 5 frames (`TITLE_STABLE_FRAMES`). It gives up after 120 frames (`TITLE_MAX_FRAMES`).
- **`imagesLoaded`**: retries until all images within two viewport heights have finished loading. Lazy images further down are skipped.
- **`switchDarkAndSettle`**: calls `cy.freezeAnimations()`, then `switchToDarkTheme()`, then blurs the active element to drop any focus ring.
- **`scrollUnderBar`**: scrolls the target element just under the first `header` with no animation (`duration: 0`).
- **`snapshotName`** and **`DEFAULT_VIEWPORTS`**: build the `<name>.<viewport>[.dark]` baseline name and supply the default viewport list.

## Relationships
- Imports `applyViewport` from `apply-viewport.ts`. Phone and tablet cases record with touch enabled.
- Imports `resolveRoute`, `switchToDarkTheme`, and the `SweepRoute` type from `sweep-state.ts`.
- Imports the `E2ERole` type from `tests/support/scenario-description.ts` and the `ViewportName` type from `scripts/e2e/viewports.ts`.
- The module visual specs (`account.visual.cy.ts`, `locales.visual.cy.ts`, `note.visual.cy.ts`, `admin.visual.cy.ts`, `realtime.visual.cy.ts`, `users.visual.cy.ts`) are the consumers and call `sweepVisual` with their own screens.
- The graph also lists `use-dictionary-aggregation.spec.ts` and `router-core.spec.ts`. The visible code shows no direct interaction with either. The router's `scrollBehavior` is only mentioned as the reason for `reduceMotion`.

## Notes
- **Not part of the gate.** Fonts and antialiasing differ between machines even with everything pinned. For that reason `test:e2e:visual` is a separate script, outside `npm run complete`.
- **Role changes the layout.** The signed-in navigation gains a whole column, so the role affects the layout and not only the content.
- **Desktop baselines carry a viewport suffix too**: the default desktop case is named `<name>.desktop`, not just `<name>`.
- **No warm-up second visit in `beforeEach`.** A visit followed immediately by another produced a nearly blank page (77 distinct colours instead of about 3100). That gave a stable but meaningless baseline.
- **Tags are namespaced** (`@visual…`). A bare `@phone` in another spec would make the grep plugin's pre-filter drop every visual spec.
- **`prepare` steps and scroll position.** After a clicking `prepare`, the page sits where Cypress' `scrollBehavior: 'top'` left it. Add `scrollTo` if the case needs a different position.
- **`scrollTo` instead of `fullPage`.** `fullPage` would repeat the fixed app bar in every stitched segment.
