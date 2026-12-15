---
source: tests/unit/scripts/e2e/browser-launch.spec.ts
source_sha256: 5a703fc477370b5e415785584409e391ec499a3f71a5757de63d0dd6aea531a4
context_sha256: 83aa7aa5bc0f36a3d93772e7e20138cc4adbf6f6c75efeeb806c94cf181a9cf2
generated_at: 2026-12-14T12:32:39.278709+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/scripts/e2e/browser-launch.spec.ts

## Purpose
Vitest unit tests for `scripts/e2e/browser-launch.ts`, which decides the browser window size and pointer settings for headless e2e runs. The tests pin down how the window is derived from a viewport matrix and which browsers get launch-option changes.

## Key elements
- **`windowFor` tests**
  - The width and the height are taken from different entries: the widest width and the tallest height.
  - A single-entry matrix returns that entry unchanged.
  - The real `VIEWPORTS` matrix yields `{ width: 1280, height: 844 }`, the desktop width with the phone height.
- **`withWindowSize` tests**
  - Electron: width and height are merged into `preferences`, and `args` is left unchanged.
  - Chromium that is not Electron: `--window-size=1280,844` is appended to `args`.
  - Headed runs and Firefox: the original options object is returned (`toBe(EMPTY)`).
- **`withDesktopPointer` tests**
  - Chromium that is not Electron: appends a `--blink-settings=primaryHoverType=2,availableHoverTypes=2,primaryPointerType=4,availablePointerTypes=4` arg, giving a hovering, fine pointer.
  - Electron and Firefox: the original options object is returned.
- **Fixtures:** `SIZE` (1280×844) and `EMPTY` (`{ args: ['--existing'], preferences: { keep: true } }`).

## Relationships
- Tests `windowFor`, `withWindowSize` and `withDesktopPointer` from `scripts/e2e/browser-launch.ts`.
- Imports `VIEWPORTS` from `scripts/e2e/viewports.ts` and passes it to `windowFor` to check the real matrix.

## Notes
- Existing `args` and `preferences` are preserved. The new values are added alongside them.
- The "leave alone" cases assert reference identity (`toBe`), so those functions must return the same options object, not a copy.
- Browsers are described by `{ name, family, isHeadless }`. Electron is `name: 'electron'` with `family: 'chromium'`.
