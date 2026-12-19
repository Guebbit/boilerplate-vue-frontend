---
source: src/app/tours/use-tour.ts
source_sha256: 4d2624a95944f9c90a40920490d17c78e525ccacd95825c6201824ebe8d90685
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-19T06:08:12.821951+00:00
model: claude-code:claude-sonnet-5-5
---

# src/app/tours/use-tour.ts

## Purpose
The only module that touches driver.js. It exposes a `useTour()` composable that assembles a tour's steps from the catalogue, drops steps whose anchors are not on screen, translates them, shows them, and records the tour as seen. driver.js and its CSS are loaded with dynamic `import()` on first use, so they stay out of the boot bundle. The file's header points to `docs/understand/tours.md`.

## Key elements
- **`isAnchorVisible(target)`** (exported): returns `true` if the element matching `tourSelector(target)` is in the DOM and painted. It uses `checkVisibility()` when available, so `display: none` ancestors count as absent. Where `checkVisibility` is missing (older engines, jsdom), being in the DOM is enough.
- **`ANCHOR_POLL_MS` (100) / `ANCHOR_WAIT_MS` (5000)**: how often, and for how long, a tour waits for anchors to appear.
- **`active`** (module-level): the currently open tour, or `undefined`. It enforces one tour at a time.
- **`useTour()`** (exported): returns `{ startTour, hasSeen }`. It is bound to `useI18n()` and `useSessionStore()`.
  - `seenKeyOf(tourId)` (internal): builds the key with `tourSeenKey(session.viewer?.id, tourId, TOURS[tourId].version)`.
  - `hasSeen(tourId)`: `true` for a known tour that this account has already seen at its current version.
  - `driveSteps(tourId)` (internal): turns the visible steps into driver.js `DriveStep`s, with `element` set to the selector and `title`/`description` translated via `t`.
  - `whenAnchored(tourId)` (internal): polls `driveSteps` every 100 ms. It resolves as soon as at least one step is visible, or with an empty list after 5 s.
  - `startTour(tourId)`: resolves `Promise<boolean>`, which is `true` if a tour opened.

## Relationships
This file has no graph neighbors. It does not interact with any other tracked file through the dependency graph.

## Notes
- `startTour` resolves `false` without showing anything when tours are disabled, the id is unknown, another tour is open or pending, or no anchor appears within 5 s. It drops the last case silently.
- `active` is set to a placeholder `{ isActive: () => true }` while waiting for anchors. This drops a second request made in the same tick (for example the auto-open and a `?tour=` together). It is replaced by the real driver instance once the tour opens, and reset to `undefined` if nothing opens or an error occurs. Errors are rethrown.
- The tour is marked seen when it opens, not when it closes. This is deliberate: a reload mid-tour must not bring it straight back.
- `progressText` passes `'{{current}}'` and `'{{total}}'` as named arguments to `t`, so driver.js fills in the actual numbers.
- The polling exists because a screen's anchors arrive shortly after its route does (the session restores, the cart loads).
