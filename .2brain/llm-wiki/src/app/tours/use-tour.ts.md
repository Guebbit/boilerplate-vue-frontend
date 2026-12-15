---
source: src/app/tours/use-tour.ts
generated_at: 2026-12-14T09:53:24.903276+00:00
model: claude-code:claude-sonnet-5-5
---

# src/app/tours/use-tour.ts

## Purpose
The single place that touches driver.js. It exposes a `useTour()` composable whose `startTour(id)` builds a tour's steps (dropping anchors not on screen), translates them, shows them, and records the tour as seen. driver.js and its stylesheet are dynamically imported on first use, so they stay out of the boot bundle. Further docs: `docs/understand/tours.md`.

## Key elements
- `isAnchorVisible(target)`: exported. Looks up the `data-tour` anchor in the DOM and returns `true` if it exists and `checkVisibility()` passes. Where `checkVisibility` is unavailable (older engines, jsdom), being in the DOM is enough.
- `useTour()`: exported composable returning `{ startTour, hasSeen }`. It uses `useI18n()` for `t` and `useSessionStore()` for the viewer.
  - `hasSeen(tourId)`: `true` only for a known tour whose seen key (account id + tour id + tour version) is already recorded.
  - `startTour(tourId)`: resolves `true` if a tour opened, `false` otherwise.
  - Internal helpers:
    - `seenKeyOf`: builds the seen key.
    - `driveSteps`: maps visible catalogue steps to driver.js `DriveStep`s with translated title and description.
    - `whenAnchored`: polls every `ANCHOR_POLL_MS` (100 ms) for up to `ANCHOR_WAIT_MS` (5000 ms) until at least one step has a visible anchor.
- Module-level `active`: holds the currently shown tour (or a placeholder while waiting), so only one tour runs at a time.

## Relationships
This file has no graph neighbors, so there are no tracked file-level interactions. It does import from other modules (the tour catalogue, seen-state, runtime-config and session modules, plus `vue-i18n` and a lazily loaded `driver.js`), but none of these are recorded as dependency-graph neighbors.

## Notes
- `startTour` resolves `false` without showing anything when tours are disabled, the id is unknown, another tour is open or pending, or no anchor appears within 5 s. In the timeout case the tour is dropped silently.
- `active` is set before the anchor wait, so a second request in the same tick (the auto-open and a `?tour=` together) is dropped.
- The tour is marked seen when it opens, not when it closes. This is deliberate: a reload mid-tour must not bring it straight back.
- The documented intent is that finishing, skipping or pressing Esc all count as seen. The code achieves this because it marks the tour seen on open.
- The progress text passes `'{{current}}'` and `'{{total}}'` as literal arguments to `t`, so driver.js can substitute them itself.
- Any error in the chain clears `active` and is rethrown to the caller.
- `active` is only cleared on a failure or an empty-steps result. This file never resets it when a tour closes. `active?.isActive()` is how a closed driver.js tour stops blocking the next one.
