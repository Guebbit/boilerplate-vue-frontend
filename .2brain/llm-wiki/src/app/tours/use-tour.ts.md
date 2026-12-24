---
source: src/app/tours/use-tour.ts
source_sha256: f05ccdd5dc649bd64c2384d5c6c7cb7c2bd078e25dba51f11927bf39286e7c1c
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-24T23:18:10.886323+00:00
model: claude-code:claude-sonnet-5-5
---

# src/app/tours/use-tour.ts

## Purpose
The single place that touches driver.js. It exposes a composable that assembles a guided tour's steps (dropping anchors not on screen), translates them, shows them, and records the tour as seen when it opens. driver.js and its stylesheet are loaded lazily on first use, so they stay out of the boot bundle. Further background is referenced in `docs/understand/tours.md`.

## Key elements
- **`isAnchorVisible(target)`** (exported): returns `true` if the element matching `tourSelector(target)` is in the DOM and painted. It uses `checkVisibility()` when available, and otherwise falls back to "in the DOM" (older engines, jsdom).
- **`useTour()`** (exported): returns `{ startTour, hasSeen }`, bound to the current `useI18n()` and session store.
  - **`hasSeen(tourId)`**: `true` only for a known tour whose per-account, per-version seen key is already recorded.
  - **`startTour(tourId)`**: resolves `true` if a tour opened, `false` otherwise.
    - It returns `false` when tours are disabled (`readToursEnabled()`), the id is unknown, another tour is active, no anchor ever appears, or the scope was disposed during the wait or import.
    - Otherwise it waits for anchors, imports driver.js and its CSS, marks the tour seen, builds the driver with translated progress and button labels, and calls `drive()`.
- Internal helpers:
  - `seenKeyOf` builds the key from `session.viewer?.id`, the tour id and `TOURS[tourId].version`.
  - `driveSteps` maps visible catalogue steps to driver.js `DriveStep`s, with `element` set to the selector and `title`/`description` run through `t()`.
  - `whenAnchored` polls `driveSteps` every `ANCHOR_POLL_MS` (100 ms) for up to `ANCHOR_WAIT_MS` (5000 ms).
- Module-level `active` holds the open tour, or a placeholder while waiting. This enforces one tour at a time.

## Relationships
- The dependency graph lists no neighbors for this file, so no interactions with other project files are documented here.

## Notes
- The tour is marked seen when it opens, not when it closes. A reload mid-tour therefore does not bring it back.
- Concurrency guard: `startTour` sets `active` to a placeholder before waiting for anchors, so a second request in the same tick (for example the auto-open and `?tour=`) is dropped.
- `onScopeDispose` sets `disposed`, ends any anchor wait with no steps, and releases `active` only if this instance holds it. This prevents a late import from opening a tour on a screen that has gone.
- Anchor polling exists because a screen's anchors arrive shortly after its route does. If none appear within 5 s, the tour is silently dropped.
- The progress text passes `'{{current}}'` and `'{{total}}'` as literal arguments to `t('tours.progress', …)`, because driver.js fills those placeholders itself.
- On an error in the chain, `active` is cleared and the error is rethrown.
