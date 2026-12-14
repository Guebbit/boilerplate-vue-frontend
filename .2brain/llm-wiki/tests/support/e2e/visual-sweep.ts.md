---
source: tests/support/e2e/visual-sweep.ts
source_sha256: 90b5c4ce7c0a822fd9ee7beb9d7318e32c400bb29227c9b168e910e64a166296
context_sha256: 8c9d07a4fe89830f6f4686822ba86bc6dd2a05836fcfc07c01f0dc0fdebbf565
generated_at: 2026-12-14T08:50:14.495886+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/support/e2e/visual-sweep.ts

## Purpose
Provides `sweepVisual`, a shared Cypress helper that runs a visual-regression sweep over a group of screens at one authentication level. It lives under `tests/support/` so every module's visual spec can import it, and it deliberately names no domain or screen list. Baselines stay beside each calling spec (`__snapshots__`), so a module's screenshots are removed with the module. The file's header comment also explains that this suite is kept outside `npm run complete`, because fonts and antialiasing shift pixels between machines.

## Key elements
- **`sweepVisual(label, screens, role?)`**: the exported entry point. It opens a `describe("visual regression — <label>")` block. For each screen and each viewport it generates one `it(...)` titled `<name>.<viewport>[.dark] matches its baseline`. `beforeEach` does `cy.visit('/en')`, `cy.restore()`, and then `cy.loginAs(role)` if a role is given.
- **`VisualSweepCase`** (exported interface): one screen to snapshot. Fields:
  - `name`, `route` (a `SweepRoute`, which may be a lookup resolved later), `readySelector`.
  - `prepare`: a step that puts the page in the state to photograph.
  - `viewports`: defaults to `['desktop']`.
  - `theme`: `'dark'`.
  - `scrollTo`: scrolls an element to just under the app bar.
  - `redact`: replaces text that varies between runs with a fixed placeholder.
  - `redactIfPresent`: the same for rows that may not exist.
- **`VisualSweepEntry`**: either a terse `[name, route, readySelector]` tuple or a full `VisualSweepCase`. `toCase` normalizes both to the object form with a `'name' in entry` check.
- **`reduceMotion`**: emulates `prefers-reduced-motion: reduce` through the Chrome DevTools protocol, then asserts that the emulation took effect.
- **`titleSettled`**: uses `requestAnimationFrame` to wait until the first `h1`'s top position has held still for 5 frames, giving up after 120 frames.
- **`imagesLoaded`**: retries until every image within about two viewport heights has finished loading. Lazy images further down are skipped.
- **`switchDarkAndSettle`**: freezes animations, switches to the dark theme, and blurs the active element to drop the focus ring.
- **`scrollUnderBar`**: scrolls an element to just under the first `header`, with duration 0.
- **`snapshotName`**: builds `<name>.<viewport>[.dark]`.

## Relationships
- `scripts/e2e/viewports.ts`: supplies the `ViewportName` type used for the `viewports` field and `DEFAULT_VIEWPORTS`.
- `tests/support/e2e/apply-viewport.ts`: `applyViewport` sets the size for each generated test. Phone and tablet cases record with touch on.
- `tests/support/e2e/sweep-state.ts`: supplies `resolveRoute`, `switchToDarkTheme` and the `SweepRoute` type.
- `tests/support/scenario-description.ts`: supplies the `E2ERole` type for the `role` argument.
- `src/modules/notes/tests/e2e/note.visual.cy.ts`: a module visual spec that calls this helper. Each module owns its own screen list.
- `tests/unit/app/router/router-core.spec.ts`: no direct code interaction is visible in this file. The comment on `reduceMotion` does refer to the router's `scrollBehavior` (smooth unless reduced motion).

## Notes
- Custom commands the file relies on but does not define: `cy.compareSnapshot()`, `cy.freezeForVisual()`, `cy.freezeAnimations()`, `cy.restore()`, `cy.loginAs()` and `cy.subjectId()`.
- Do not add a warm-up second `cy.visit`. A comment records that doing so produced an essentially blank page (77 colours instead of about 3100), which gives a stable baseline that asserts nothing.
- Each test carries namespaced tags, because a plain `@phone` tag in another spec would make the grep plugin's pre-filter drop every visual spec.
- `redact` replaces text rather than hiding it, because a hidden cell still sizes its column by its text.
- `scrollTo` is used instead of `fullPage` so the fixed app bar is not repeated in stitched segments.
- The viewport is pinned in `cypress.config.ts`. Clock and animations are frozen by `cy.freezeForVisual()`. Data comes from the seeded demo profile.
