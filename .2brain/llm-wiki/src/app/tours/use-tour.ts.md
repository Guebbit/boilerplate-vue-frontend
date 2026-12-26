---
source: src/app/tours/use-tour.ts
source_sha256: f05ccdd5dc649bd64c2384d5c6c7cb7c2bd078e25dba51f11927bf39286e7c1c
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-24T23:28:49.933033+00:00
model: claude-code:claude-sonnet-5-5
---

# src/app/tours/use-tour.ts

## Purpose
The only file that touches driver.js. It exposes a composable, `useTour()`, whose `startTour(id)` builds a tour's steps from the catalogue, drops steps whose anchors aren't on screen, translates them, and shows them. The tour is marked as seen when it opens. driver.js and its CSS are imported dynamically on first use, so they stay out of the boot bundle.

## Key elements
- `isAnchorVisible(target)`: exported. Returns true if the `data-tour` element exists in the DOM and `checkVisibility()` passes. Where `checkVisibility` is missing (older engines, jsdom), being in the DOM is enough.
- `useTour()`: exported composable bound to the current `vue-i18n` and session store. It returns `{ startTour, hasSeen }`.
- `startTour(tourId): Promise<boolean>`: resolves `false` and shows nothing in these cases:
  - Tours are disabled (`readToursEnabled()`).
  - The id is unknown.
  - Another tour is already open.
  - No anchor appears within the wait.
  - The owning scope was disposed.
  
  Otherwise it loads driver.js, calls `markTourSeen`, configures and drives the tour, and resolves `true`.
- `hasSeen(tourId)`: true for a known tour whose seen key is already recorded.
- `seenKeyOf` (internal): `tourSeenKey(session.viewer?.id, tourId, TOURS[tourId].version)`. The key is per account and per tour version.
- `driveSteps` (internal): maps `visibleSteps(...)` to driver.js `DriveStep`s, with `element` from `tourSelector(step.target)` and the title and description translated through `t`.
- `whenAnchored` (internal): polls every `ANCHOR_POLL_MS` (100 ms) for visible steps. It resolves with the steps as soon as at least one exists, or with none after `ANCHOR_WAIT_MS` (5 s).
- Module-level `active`: the single tour slot.

## Relationships
This file has no neighbors in the dependency graph, so no interactions with other project files are documented here.

## Notes
- **One tour at a time.** `active` is shared across all `useTour` instances. While waiting for anchors, `startTour` parks a placeholder in `active`, so a second request in the same tick (auto-open plus `?tour=`) is dropped.
- **Marked seen on open, not on close.** A reload mid-tour therefore doesn't bring the tour back. Finishing, skipping and dismissing with Esc all count as seen.
- **Waiting for anchors.** The wait exists because a screen's anchors arrive shortly after its route does. If none appear within 5 s, the tour is dropped silently.
- **Scope disposal.** `onScopeDispose` sets `disposed`, ends the anchor wait with no steps, and releases `active` only if this instance holds it. Because of the `disposed` check, a late driver.js import won't open a tour on a screen that is gone.
- **Progress text.** `progressText` passes the literal `{{current}}` and `{{total}}` strings as i18n arguments, and driver.js fills them in.
- **Errors.** If the load or setup throws, `active` is cleared and the error is re-thrown, so callers see the rejection.
- **Single wait slot.** `stopWaiting` holds only the latest request's wait.
