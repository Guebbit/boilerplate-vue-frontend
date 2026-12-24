---
source: tests/unit/app/tours.spec.ts
source_sha256: 988bf1ed555c56d0dddbc566fda31acdc37732bba2abe85a599da2937d0df8d2
context_sha256: 488960c50e69d6683ab7592564204292e305a0b4b1de2096accda50767224f39
generated_at: 2026-12-24T04:22:21.640152+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/app/tours.spec.ts

## Purpose
Vitest unit tests for the guided-tours feature. They cover three things. The first is the catalogue's pure step assembly (ordering, dropping steps whose anchors are absent). The second is the build-wide guarantee that every module-contributed step names a known tour and has copy in English and Italian. The third is `useTour` driving a real driver.js popover in jsdom: it opens, records the tour as seen, returns focus, and passes an axe accessibility check.

## Key elements
- `step(tour, id, order?)` – helper that builds an `AppTourStep` with throwaway copy.
- `lookup(dictionary, key)` – resolves a dotted i18n key through a nested object, or returns `undefined`.
- `Page` – test component with three `data-tour` anchors: `nav-main`, `user-menu`, and a hidden `admin-menu` (`display: none`).
- `closeWithEscape()` – dispatches an Escape `keyup` on `document` and waits for `.driver-popover` to disappear.
- `mountTour()` – mounts a host component that runs `useTour()` and exposes it, attached to `document.body` with the `i18n` plugin.
- Test groups:
  - `stepsOfTour`: filters by tour and sorts by `order`, with unordered steps last.
  - `visibleSteps`: drops steps whose anchor isn't on screen, which is how roles differ.
  - `catalogueOf`: adds the shell's `welcome` tour (`version: 1, auto: true`) and throws if a module declares `welcome`.
  - "what the build contributes":
    - Module tours name only tours present in `TOURS`.
    - Every module step has title and body copy in `en` and `it`.
    - Shell `tours` keys match between the two locale files.
    - Shell steps resolve to strings in the English dictionary.
    - Only `welcome` is `auto`.
  - `isAnchorVisible`: false for a missing anchor, true for a mounted one.
  - `useTour`:
    - Opens the steps whose anchors exist, marks the tour seen both via `hasSeen` and in `tourSeenKey('acc-1', 'welcome', version)` storage, and has no axe violations.
    - Esc closes the popover and restores focus to the trigger.
    - An unknown tour resolves `false`.
    - Unmounting while waiting for an anchor leaves no pending timer, resolves `false`, and doesn't block the next tour.
    - Unmounting while driver.js is loading opens nothing.

## Relationships
- `tests/support/unit/axe.ts`: supplies `axeViolations()`, awaited in the `useTour` test and expected to return `[]`.

## Notes
- `beforeEach` creates a fresh Pinia, clears the `toursSeen` localStorage key and loads the `en` locale. `afterEach` empties `document.body`.
- The `useTour` test sets `session.viewer` to a user with id `acc-1`, so the seen record is keyed per account.
- The timer-leak test uses fake timers and restores real timers in `finally`.
- The module copy check awaits each enabled module's lazy `locales[locale]()` loader and also searches the shell dictionary.
