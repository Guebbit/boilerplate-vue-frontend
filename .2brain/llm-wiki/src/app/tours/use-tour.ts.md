---
source: src/app/tours/use-tour.ts
generated_at: 2026-12-15T05:18:40.902900+00:00
model: claude-code:claude-sonnet-5-5
---

# src/app/tours/use-tour.ts

## Purpose
This file is the only place that touches driver.js. It provides the `useTour` composable. Its `startTour(id)` builds a tour's steps, drops steps whose anchors aren't on screen, translates them, shows them, and records the tour as seen. driver.js and its stylesheet are loaded on first use, so they stay out of the boot bundle. The file's header points to `docs/understand/tours.md` for background.

## Key elements
- **`isAnchorVisible(target)`** (exported): returns true if the `data-tour` selector matches an element in the DOM and that element is painted. It uses `checkVisibility()` when available. Where that method is missing (older engines, jsdom), being in the DOM is enough.
- **`ANCHOR_POLL_MS` (100) / `ANCHOR_WAIT_MS` (5000)**: how often, and for how long, a tour waits for its anchors to appear.
- **`active`** (module-level): the popover currently on screen. It enforces one tour at a time.
- **`useTour()`** (exported): returns `{ startTour, hasSeen }`. It is bound to `useI18n` (`t`) and `useSessionStore`.
  - `seenKeyOf(tourId)`: builds the seen key from the viewer id, the tour id and the tour's `version`, using `tourSeenKey`.
  - `hasSeen(tourId)`: true only for a known tour whose seen key is already stored.
  - `driveSteps(tourId)`: filters the catalogue steps with `visibleSteps(..., isAnchorVisible)`. It maps them to driver.js `{ element, popover: { title, description } }` with translated text.
  - `whenAnchored(tourId)`: polls every 100 ms until at least one step is visible. After 5 s it resolves with no steps.
  - `startTour(tourId)`: returns `Promise<boolean>`, true if a tour opened.

## Relationships
The dependency graph lists no neighbors for this file, so there are no tracked interactions with other files in the graph. The imports in the source show what it uses:
- The tour catalogue helpers (`TOURS`, `isKnownTour`, `stepsOfTour`, `visibleSteps`, `tourSelector`).
- The seen-state helpers (`hasSeenTour`, `markTourSeen`, `tourSeenKey`).
- `readToursEnabled()`, a global on/off switch.
- `useSessionStore().viewer?.id`, which makes the seen key per account.
- `vue-i18n`, which translates step titles and bodies, button labels and the progress text.
- `driver.js` and its stylesheet, which are dynamically imported inside `startTour`.

## Notes
- `startTour` resolves `false` without showing anything when tours are disabled, the id is unknown, another tour is open or pending, or no anchor appears within 5 s. The timeout is silent.
- `active` is set to a placeholder before the anchor wait. A second request in the same tick (for example the auto-open and `?tour=`) is therefore dropped. It is cleared when no steps are found, and again on error. On error the rejection is rethrown.
- The tour is marked seen when it opens, not when it closes. A reload mid-tour therefore won't bring it straight back.
- The progress text passes `'{{current}}'` and `'{{total}}'` as literal arguments to the i18n message. driver.js substitutes the real values itself.
- After `tour.drive()`, `active` holds the driver instance. `active?.isActive()` is how a later `startTour` call finds out whether a tour is still open.
- The header comment says finishing, skipping and Esc all count as seen. The code achieves this by marking seen on open, not by hooking close events.
