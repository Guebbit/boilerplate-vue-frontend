---
source: scripts/e2e/browser-launch.ts
source_sha256: 7098fc72d2bf6623f506eb4a38e951ebb53eae60bbc1595f7c30cc31c45ae1b2
context_sha256: f2aa7305a6183b454920afe1bbea729b690f3704122619174153de3ecdf078e6
generated_at: 2026-12-14T07:46:38.373631+00:00
model: claude-code:claude-sonnet-5-5
---

# scripts/e2e/browser-launch.ts

## Purpose
Holds the logic for what the single `before:browser:launch` handler in `cypress.config.ts` does to a browser. Cypress keeps only the last handler registered for that event, so each launch tweak is written here as a pure function and the config composes them. There are two tweaks: the window size, and the pointer a headless Chromium reports.

## Key elements
- `WindowSize`: `{ width, height }` in CSS pixels.
- `LaunchBrowser`: the part of Cypress' `Browser` that this module reads (`name`, `family`, `isHeadless`).
- `LaunchOptions`: the part of Cypress' `BrowserLaunchOptions` that this module writes (`args`, `preferences`).
- `windowFor(viewports)`: returns a window with the largest width and the largest height across all viewports. These are independent maxima, so the result may not match any single entry. A smaller window would clip screenshots.
- `withWindowSize(browser, launchOptions, size)`: applies the window size to headless runs only.
  - Electron: sets `width` and `height` in `preferences`.
  - Chromium family: appends `--window-size=W,H` to `args`.
  - Non-headless runs and other browsers (e.g. Firefox) get the options back unchanged.
- `withDesktopPointer(browser, launchOptions)`: for headless Chromium that is not Electron, appends a `--blink-settings=...` argument. It sets hover type 2 (can hover) and pointer type 4 (fine), so the browser reports a mouse instead of "no pointer". Electron and Firefox are left alone.

## Relationships
- `cypress.config.ts` composes these functions inside its `before:browser:launch` handler. The functions are written to be composed this way because Cypress honors only one handler.
- `tests/unit/scripts/e2e/browser-launch.spec.ts` is the unit spec for these pure functions.

## Notes
- All functions return new objects (spread copies) and never mutate the options they receive. They are generic over `TOptions extends LaunchOptions`, so extra properties on the options pass through.
- Headless Chromium has no pointing device, so without `withDesktopPointer` it reports `hover: none`. Vuetify's touch-only CSS then renders at desktop width.
- Known limit: once touch emulation is turned off, Chromium falls back to "no pointer", not to the Blink flags. A desktop test that follows a touch test in the same spec therefore runs with no pointer.
- Without `withWindowSize`, a headless window is 1280×720, and Cypress clips viewport-sized screenshots to it.
