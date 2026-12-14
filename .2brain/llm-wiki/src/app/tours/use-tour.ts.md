---
source: src/app/tours/use-tour.ts
generated_at: 2026-12-14T08:05:34.862683+00:00
model: claude-code:claude-sonnet-5-5
---

# src/app/tours/use-tour.ts

## Purpose
The single place that touches driver.js. It exposes a `useTour()` composable whose `startTour(id)` assembles a tour's steps (dropping anchors not on screen), translates them, shows them, and records the tour as seen. driver.js and its CSS are loaded lazily on first use so they stay out of the boot bundle. Further docs: `docs/understand/tours.md`.

## Key elements
- `isAnchorVisible(target)`: true if the `data-tour` anchor exists in the DOM and is painted. It uses `checkVisibility()` when available. Without it (older engines, jsdom) it falls back to "in the DOM".
- `ANCHOR_POLL_MS` (100) and `ANCHOR_WAIT_MS` (5000): the poll interval and the maximum wait for anchors to appear.
- `active` (module-level): the currently open or pending tour. It enforces one tour at a time.
- `useTour()`: returns `{ startTour, hasSeen }`, bound to the current `vue-i18n` instance and the session store.
  - `hasSeen(tourId)`: true if the tour is known and its seen key is already stored. The key combines the viewer id with the tour's current version.
  - `startTour(tourId)`: returns `Promise<boolean>`, which is true if a tour opened. It resolves `false` and shows nothing when:
    - tours are disabled (`readToursEnabled()`);
    - the id is unknown;
    - another tour is active;
    - no step ever finds an anchor.
  - Internal helpers `seenKeyOf`, `driveSteps` (catalogue steps filtered by visibility and mapped to driver.js `DriveStep`s with translated title and body) and `whenAnchored` (polls until at least one step is visible, or gives up after 5 s with no steps).

## Relationships
No graph neighbors are listed for this file, so no relationships to other files are documented here. It imports from the tour catalogue, the tour-seen, runtime-config and session modules under `@/`, plus `vue-i18n` and `driver.js`, but none of these are graph neighbors.

## Notes
- `active` is set synchronously before waiting for anchors, so a second request in the same tick (e.g. auto-open plus `?tour=`) is dropped. It is cleared if no steps are found or if loading fails. The `.catch` rethrows after clearing `active`.
- The tour is marked seen when it opens, not when it closes, so a reload mid-tour does not bring it back.
- Waiting for anchors is needed because a screen's anchors appear shortly after its route does (session restore, cart load).
- `progressText` passes `'{{current}}'` and `'{{total}}'` as literal arguments to the i18n message. driver.js substitutes the real values itself.
- The `active` stub placed during the wait is `{ isActive: () => true }`. It is replaced by the real driver instance once the tour opens, and nothing in this file resets it when that tour closes. `active?.isActive()` relies on driver.js's own `isActive` to report that.
