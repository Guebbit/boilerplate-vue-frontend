---
source: scripts/e2e/browser-launch.ts
source_sha256: 7098fc72d2bf6623f506eb4a38e951ebb53eae60bbc1595f7c30cc31c45ae1b2
context_sha256: f2aa7305a6183b454920afe1bbea729b690f3704122619174153de3ecdf078e6
generated_at: 2026-12-14T09:34:17.519981+00:00
model: claude-code:claude-sonnet-5-5
---

# scripts/e2e/browser-launch.ts

## Purpose
Holds the pure functions that adjust a browser's launch options for Cypress e2e runs. Cypress keeps only the last `before:browser:launch` handler registered, so all launch tweaks live here and `cypress.config.ts` composes them inside its single handler. There are two seams: the window size and the pointer a headless Chromium reports.

## Key elements
- `WindowSize`: `{ width, height }` in CSS pixels.
- `LaunchBrowser`: the slice of Cypress' `Browser` that is read (`name`, `family`, `isHeadless`).
- `LaunchOptions`: the slice of `BrowserLaunchOptions` that is written (`args`, `preferences`).
- `windowFor(viewports)`: returns the largest width and the largest height across a set of viewports. These are independent maxima, so the result may match no single entry.
- `withWindowSize(browser, launchOptions, size)`: sets the window size for headless runs only.
  - Electron: sets `width` and `height` in `preferences`.
  - Chromium family: appends `--window-size=W,H` to `args`.
  - Non-headless runs and other browsers (Firefox) are returned unchanged.
- `withDesktopPointer(browser, launchOptions)`: for headless Chromium, appends a `--blink-settings` arg that sets hover type 2 (can hover) and pointer type 4 (fine). The effect is a mouse-like pointer. Electron and non-Chromium browsers are returned unchanged.

## Relationships
- `cypress.config.ts`: composes these functions in its `before:browser:launch` handler. The comments say it supplies the viewport matrix and window size, but the config itself is not shown here.
- `tests/unit/scripts/e2e/browser-launch.spec.ts`: the unit spec for these pure functions.

## Notes
- Both `with*` functions are generic over `TOptions extends LaunchOptions` and return new objects. They never mutate the input, and they return the original object when nothing applies.
- Without the window-size tweak, a headless window is 1280×720 and Cypress clips viewport-sized screenshots to it. `cypress open` keeps the developer's own window.
- Known limit of `withDesktopPointer`: once touch emulation is turned off, the browser falls back to "no pointer", not to these flags. A desktop test that follows a touch test in the same spec therefore runs with no pointer.
- The pointer flag exists because a pointer-less headless Chromium reports `hover: none`, which makes Vuetify's touch-only CSS render at desktop width.
