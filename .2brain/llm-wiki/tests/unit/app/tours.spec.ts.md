---
source: tests/unit/app/tours.spec.ts
source_sha256: 988bf1ed555c56d0dddbc566fda31acdc37732bba2abe85a599da2937d0df8d2
context_sha256: 488960c50e69d6683ab7592564204292e305a0b4b1de2096accda50767224f39
generated_at: 2026-12-24T23:51:38.586194+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/app/tours.spec.ts

## Purpose
Unit tests for the guided-tour feature. They cover the catalogue's pure step assembly (ordering, dropping steps whose anchors are absent). They check that every tour step the build contributes names a known tour and has copy in both English and Italian. They also run `useTour` against a real driver.js popover in jsdom, checking that it opens, records the tour as seen, returns focus, and has no axe violations.

## Key elements
- `step(tour, id, order?)`: builds an `AppTourStep` with throwaway title and body.
- `lookup(dictionary, key)`: resolves a dotted i18n key in a nested dictionary and returns `undefined` if any part is missing.
- `Page`: a test component with three `data-tour` anchors: `nav-main`, `user-menu`, and a hidden `admin-menu` (`display: none`).
- `closeWithEscape()`: dispatches an Escape `keyup` on `document` and waits for `.driver-popover` to disappear.
- `mountTour()`: mounts a host component that runs `useTour()` and exposes its API. It attaches to `document.body` and installs the `i18n` plugin.
- Test groups:
  - `stepsOfTour`: filters to the named tour. It sorts by `order`, with unordered steps last. It returns an empty list for an unknown tour.
  - `visibleSteps`: filters steps through a visibility predicate.
  - `catalogueOf`: adds the shell's `welcome` tour (`version: 1, auto: true`) to the module tours. It throws if a module declares `welcome`.
  - "what the build contributes":
    - Module tours only name tours present in `TOURS`.
    - Every module step's title and body keys exist in the en and it dictionaries.
    - The shell's `tours` keys match across the two languages, and the shell's welcome steps have English copy.
    - Only `welcome` is `auto`.
  - `isAnchorVisible`: false for a missing anchor, true for a mounted one.
  - `useTour`:
    - The happy path: `startTour('welcome')` resolves `true`, the popover opens and shows "Find your way", `hasSeen` flips, and the seen key is stored via `tourSeenKey`/`hasSeenTour`. The page then passes `axeViolations()`.
    - Esc closes the popover and focus returns to the trigger.
    - An unknown tour resolves `false`.
    - Unmounting before any anchor shows leaves no timer, resolves `false`, and lets the next tour start (fake timers).
    - Unmounting while driver.js is still loading opens nothing.

## Relationships
- `tests/support/unit/axe.ts`: supplies `axeViolations()`, which the happy-path `useTour` test asserts returns `[]` while the popover is open.

## Notes
- `beforeEach` sets a fresh Pinia, clears the `toursSeen` item from `localStorage`, and loads the `en` locale. `afterEach` empties `document.body`.
- The copy-coverage tests run against the real `enabledModules`. Adding a module tour step without both translations fails them.
- The fake-timer test restores real timers in a `finally` block.
