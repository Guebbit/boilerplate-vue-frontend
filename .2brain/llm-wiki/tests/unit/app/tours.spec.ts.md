---
source: tests/unit/app/tours.spec.ts
source_sha256: ffd7cb0cc7cac0044b6a269ffb970736807fc30c63464ec066827df527bcdd25
context_sha256: 488960c50e69d6683ab7592564204292e305a0b4b1de2096accda50767224f39
generated_at: 2026-12-14T12:14:14.572865+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/app/tours.spec.ts

## Purpose
Vitest unit spec for the guided-tours feature. It covers the catalogue's pure step assembly (ordering, dropping absent anchors) and checks that every tour step the build contributes names a known tour and has copy in both English and Italian. It also runs `useTour` against a real driver.js popover in jsdom: the tour opens, is recorded as seen, focus returns to the trigger, and axe finds no violations.

## Key elements
- `step()` – builds a throwaway `AppTourStep` for tests.
- `lookup()` – walks a dotted key through a nested locale dictionary and returns `undefined` if any part is missing.
- `Page` – test component with three `data-tour` anchors: `nav-main`, `user-menu`, and a hidden `admin-menu` (`display: none`).
- `closeWithEscape()` – dispatches an Escape `keyup` on `document` and waits for `.driver-popover` to disappear.
- `mountTour()` – mounts a host component that exposes `useTour()`. It attaches to `document.body` and installs `i18n`.
- `beforeEach` / `afterEach` – set up a fresh Pinia, clear the `toursSeen` localStorage key, and load the `en` locale. After each test the body is emptied.
- Test groups:
  - `stepsOfTour` – filters by tour and sorts by `order`, with unordered steps last. It returns an empty list for an unknown tour.
  - `visibleSteps` – drops steps whose anchor isn't on screen, which is how roles differ.
  - `catalogueOf` – adds the shell's `welcome` tour (`version: 1`, `auto: true`). It throws if a module declares `welcome`.
  - "what the build contributes":
    - Module tours only name tours present in `TOURS`.
    - Each module step's title and body exist in the English and Italian dictionaries (shell plus module locales).
    - Shell `tours` keys are identical in the English and Italian shell dictionaries, and the shell's `welcome` steps have English copy.
    - Only `welcome` is automatic.
  - `isAnchorVisible` – false for a missing anchor, true for a mounted one.
  - `useTour` – covers three cases:
    - Opening the welcome tour for a signed-in viewer: the popover appears with the text "Find your way", `hasSeen` becomes true, and the seen key is stored. It then asserts that `axeViolations()` returns `[]`.
    - Esc closes the popover and focus returns to the trigger element.
    - `startTour('nonsense')` resolves to `false`.

## Relationships
- `tests/support/unit/axe.ts` – supplies `axeViolations()`, used in the `useTour` test to check the open popover for accessibility violations.

## Notes
- The locale-coverage tests iterate over `enabledModules`, so they check whatever modules the current build enables rather than a fixed list.
- The `useTour` tests that open a popover call `closeWithEscape()` before unmounting. The tests rely on this to clear driver.js state. The Esc test also asserts that focus is restored.
