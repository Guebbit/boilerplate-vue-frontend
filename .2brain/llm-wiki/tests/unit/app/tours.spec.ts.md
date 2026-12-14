---
source: tests/unit/app/tours.spec.ts
source_sha256: ffd7cb0cc7cac0044b6a269ffb970736807fc30c63464ec066827df527bcdd25
context_sha256: 488960c50e69d6683ab7592564204292e305a0b4b1de2096accda50767224f39
generated_at: 2026-12-14T08:59:40.178535+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/app/tours.spec.ts

## Purpose
Vitest unit spec for the guided-tour feature. It covers the catalogue's pure step assembly, checks that every tour step the build contributes names a known tour and has copy in English and Italian, and exercises `useTour` against a real driver.js popover in jsdom (it opens, is recorded as seen, returns focus, and has no axe violations).

## Key elements
- `step(tour, id, order?)`: helper that builds an `AppTourStep` with throwaway title/body.
- `lookup(dictionary, key)`: walks a dotted i18n key through a nested object and returns `undefined` if any part is missing.
- `Page`: test component with `nav-main` and `user-menu` anchors (via `data-tour`) plus a hidden `admin-menu` anchor (`display: none`).
- `closeWithEscape()`: dispatches an Escape `keyup` on `document` and waits for `.driver-popover` to disappear.
- `mountTour()`: mounts a host component that runs `useTour()` and renders `Page`, attached to `document.body` with the `i18n` plugin.
- `describe` blocks:
  - `stepsOfTour`: filters by tour and sorts by `order`, with unordered steps last. It returns an empty array for a tour nobody contributed to.
  - `visibleSteps`: drops steps whose anchor is not visible.
  - `catalogueOf`: adds the shell's `welcome` tour (`version: 1, auto: true`) to the modules' tours. It throws if a module declares `welcome`.
  - `what the build contributes`:
    - Every module tour is in `TOURS`.
    - Every module step's title and body keys resolve in the `en` and `it` dictionaries.
    - The `tours` keys match across the two shell locale files.
    - The shell's own welcome steps have English copy.
    - Only `welcome` is marked `auto`.
  - `isAnchorVisible`: false for a missing anchor, true for a mounted one.
  - `useTour`:
    - `startTour('welcome')` opens the popover with the "Find your way" text, marks the tour seen via `hasSeen`, and writes the seen entry that `hasSeenTour` reads. The axe check passes.
    - Esc closes the popover and focus returns to the trigger.
    - An unknown tour resolves to `false`.

## Relationships
- `tests/support/unit/axe.ts`: provides `axeViolations()`, which the first `useTour` test calls on the open popover and expects to return `[]`.

## Notes
- `beforeEach` creates a fresh Pinia, clears the `toursSeen` entry from `localStorage`, and loads the `en` locale. `afterEach` empties `document.body`.
- The popover tests mount with `attachTo: document.body`, and each one closes the popover (Esc) or unmounts the wrapper before ending.
- Copy checks for module steps depend on `enabledModules`, so they cover whichever modules are enabled in the current build.
