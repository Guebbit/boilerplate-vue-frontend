---
source: tests/support/e2e/visual-sweep.ts
source_sha256: 90b5c4ce7c0a822fd9ee7beb9d7318e32c400bb29227c9b168e910e64a166296
context_sha256: 9d6bc1766b46c8477b37228463c3e330ca22699dc58f39a7881f130b2fb5c077
generated_at: 2026-12-29T06:18:32.291206+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/support/e2e/visual-sweep.ts

## Purpose
Provides `sweepVisual`, a shared helper that every module's visual-regression Cypress spec uses to snapshot a set of screens at one authentication level. It exists so baselines stay beside each module's spec (in its own `__snapshots__` folder) instead of in one central folder. The file itself names no domain or screens. It also holds the logic that freezes everything that varies between runs, so screenshots are stable.

## Key elements
- **`sweepVisual(label, screens, role?)`**: creates a `describe("visual regression — <label>")`. In `beforeEach` it visits `/en`, runs `cy.restore()`, and calls `cy.loginAs(role)` if a role is given. It then generates one `it` per screen per viewport, titled `<name>.<viewport>[.dark] matches its baseline`.
- **`VisualSweepCase`** (interface): a screen's configuration.
  - `name`, `route` (a `SweepRoute`, either a path or a lookup) and `readySelector` are the basics.
  - `prepare` puts the page in a state before the photograph.
  - `viewports` defaults to `['desktop']`.
  - `theme: 'dark'` photographs under the dark theme.
  - `scrollTo` scrolls an element to just under the app bar.
  - `redact` and `redactIfPresent` replace volatile text with the placeholder `redacted`. `redactIfPresent` tolerates no matches, for lists that may be empty.
- **`VisualSweepEntry`**: either a `[name, route, readySelector]` tuple or a full `VisualSweepCase`. `toCase` normalizes both to the object form, using `'name' in entry` to discriminate the union.
- **`reduceMotion`**: emulates `prefers-reduced-motion: reduce` through the Chrome DevTools protocol so the router's smooth scroll jumps. It then asserts that the emulation took effect.
- **`titleSettled`**: waits via `requestAnimationFrame` until the `h1`'s top has held still for 5 frames. It gives up after 120 frames.
- **`imagesLoaded`**: retries until images near the viewport (within 2× the client height) have finished loading. Lazy images further down are skipped.
- **`switchDarkAndSettle`**: calls `cy.freezeAnimations()`, switches to the dark theme, then blurs the active element to drop the focus ring.
- **`scrollUnderBar`**: scrolls an element to just below the first `header`, with duration 0.
- **`snapshotName`**: builds `<name>.<viewport>[.dark]`.

## Relationships
- Imports the `E2ERole` type from `tests/support/scenario-description.ts`.
- Imports the `ViewportName` type from `scripts/e2e/viewports.ts`.
- Calls `applyViewport` from `tests/support/e2e/apply-viewport.ts`. Phone and tablet cases record with touch on.
- Uses `resolveRoute`, `switchToDarkTheme` and the `SweepRoute` type from `tests/support/e2e/sweep-state.ts`.
- Consumed by the module visual specs: `account.visual.cy.ts`, `locales.visual.cy.ts`, `note.visual.cy.ts`, `admin.visual.cy.ts`, `realtime.visual.cy.ts`, `personal-tokens.visual.cy.ts` and `users.visual.cy.ts`. Each passes its own screens and role.
- The listed unit specs (`use-dictionary-aggregation.spec.ts`, `user-edit-view.spec.ts`, `router-core.spec.ts`) are graph neighbors. Nothing in the visible content shows a direct interaction.

## Notes
- The suite is deliberately kept out of `npm run complete`. It runs through the separate `test:e2e:visual` script, because fonts and antialiasing differ between machines, so it is a report and not a gate.
- Baselines are named `<name>.<viewport>[.dark].png`, and desktop is included in the name.
- There is intentionally no warm-up second `cy.visit`. Visiting a route twice in a row produced an essentially blank page (77 colours instead of about 3100). A blank baseline is stable and never fails, so it asserts nothing.
- Test tags are namespaced (visual-specific). A plain `@phone` tag in another spec would make the grep plugin's pre-filter drop every visual spec.
- Redaction replaces text instead of hiding the element. A hidden cell would still size its column by its text, so the layout would still move.
- The viewport, clock and animations are frozen elsewhere: the viewport in `cypress.config.ts`, and the clock and animations by `cy.freezeForVisual()`.
