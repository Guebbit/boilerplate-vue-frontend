---
source: tests/unit/scripts/e2e/browser-launch.spec.ts
source_sha256: 5a703fc477370b5e415785584409e391ec499a3f71a5757de63d0dd6aea531a4
context_sha256: 83aa7aa5bc0f36a3d93772e7e20138cc4adbf6f6c75efeeb806c94cf181a9cf2
generated_at: 2026-12-14T09:16:50.858062+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/scripts/e2e/browser-launch.spec.ts

## Purpose
Vitest unit tests for `scripts/e2e/browser-launch.ts`, which decides the browser window size and pointer settings used in headless e2e runs. The tests pin down how the window size is derived from a viewport matrix and which browsers get launch-option changes.

## Key elements
- **`windowFor` tests**: The window takes the maximum width from one entry and the maximum height from another, as in `{wide, tall}` giving 1000×900. A single-entry matrix returns that entry. For the real `VIEWPORTS` matrix the result is `{ width: 1280, height: 844 }`, the desktop width and the phone height.
- **`withWindowSize` tests**:
  - Electron (headless): `width` and `height` are merged into `preferences`, and `args` is unchanged.
  - Non-Electron Chromium (headless): `--window-size=1280,844` is appended to `args`.
  - Headed runs and Firefox: the original options object is returned unchanged (`toBe(EMPTY)`).
- **`withDesktopPointer` tests**:
  - Non-Electron Chromium: appends a `--blink-settings=primaryHoverType=2,availableHoverTypes=2,primaryPointerType=4,availablePointerTypes=4` arg, giving a hovering, fine pointer.
  - Electron and Firefox: the options are returned unchanged (the test notes Electron already reports a mouse).
- **Fixtures**: `SIZE` is `{ width: 1280, height: 844 }`. `EMPTY` is `{ args: ['--existing'], preferences: { keep: true } }`, used to check that existing args and preferences are preserved.

## Relationships
- Imports `windowFor`, `withWindowSize` and `withDesktopPointer` from `scripts/e2e/browser-launch.ts`, the module under test.
- Imports `VIEWPORTS` from `scripts/e2e/viewports.ts` to check that `windowFor` produces 1280×844 for the real viewport matrix.

## Notes
- The "leave alone" cases assert reference identity (`toBe`), so these functions must return the same options object, not a copy, when they make no change.
- Browser descriptors are passed as `{ name, family, isHeadless }`.
- If `VIEWPORTS` changes, the 1280×844 expectation will need to change with it.
