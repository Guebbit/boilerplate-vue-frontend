---
source: src/app/tours/use-tour.ts
source_sha256: 4d2624a95944f9c90a40920490d17c78e525ccacd95825c6201824ebe8d90685
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-19T04:31:01.502858+00:00
model: claude-code:claude-sonnet-5-5
---

# src/app/tours/use-tour.ts

## Purpose
The only module that touches driver.js. It exposes a `useTour()` composable that builds a tour's steps from the catalogue, drops steps whose anchors aren't on screen, translates them, shows them, and records the tour as seen. driver.js and its CSS are loaded lazily on first use, so they stay out of the boot bundle. Further docs are in `docs/understand/tours.md`.

## Key elements
- **`isAnchorVisible(target)`** (exported): returns true if `document.querySelector(tourSelector(target))` finds an element. It also uses `checkVisibility()` when available, so `display: none` ancestors count as absent. Where `checkVisibility` is missing (older engines, jsdom), being in the DOM is enough.
- **`ANCHOR_POLL_MS` (100) / `ANCHOR_WAIT_MS` (5000)**: the poll interval and the upper bound when waiting for anchors.
- **`active`** (module-level): the popover currently on screen. It enforces one tour at a time.
- **`useTour()`** (exported): returns `{ startTour, hasSeen }`, bound to the current `useI18n()` and `useSessionStore()`. Internal helpers:
  - `seenKeyOf(tourId)`: builds the key with `tourSeenKey(session.viewer?.id, tourId, TOURS[tourId].version)`.
  - `hasSeen(tourId)`: true if the tour is known and `hasSeenTour` finds its key.
  - `driveSteps(tourId)`: turns `visibleSteps(stepsOfTour(tourId), isAnchorVisible)` into driver.js `DriveStep`s, with translated title and description.
  - `whenAnchored(tourId)`: polls `driveSteps` every 100 ms. It resolves once at least one step is visible, or with an empty list after 5 s.
  - `startTour(tourId)`: returns `Promise<boolean>`, true if a tour opened.

## Relationships
This file has no graph neighbors, so it has no dependency-graph interactions to document.

## Notes
- `startTour` resolves `false` without showing anything when tours are disabled, the id is unknown, another tour is active, or no anchor appears within 5 s.
- `active` is set to a placeholder (`isActive: () => true`) while waiting for anchors, so a second request in the same tick (auto-open plus `?tour=`) is dropped. It is replaced by the real driver instance, and reset to `undefined` on the no-steps and error paths.
- The tour is marked seen when it opens, not when it closes. A reload mid-tour therefore won't bring it back. The module header also says finishing, skipping and Esc all count as seen.
- `progressText` passes the literal strings `'{{current}}'` and `'{{total}}'` as i18n arguments, because driver.js fills those placeholders itself.
- Errors from the dynamic import or `drive()` are rethrown after `active` is cleared. The function doesn't swallow them.
- `active` is shared across all `useTour()` callers because it lives at module scope.
