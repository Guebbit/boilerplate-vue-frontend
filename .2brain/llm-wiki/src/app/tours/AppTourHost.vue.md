---
source: src/app/tours/AppTourHost.vue
source_sha256: 4367c3d2621dd0f66d07c0a20975bee7993fcd68ee0f3756353b96f3de06877a
context_sha256: 2432c1cab85807e82accd10ae11676fa13e38353152032c575375c1b001dd3e6
generated_at: 2026-12-14T08:05:08.047115+00:00
model: claude-code:claude-sonnet-5-5
---

# src/app/tours/AppTourHost.vue

## Purpose
A render-nothing Vue component (`<span hidden />`) that decides when a guided tour opens. It handles two triggers: the welcome tour on a browser's first sign-in, and a `?tour=<id>` query parameter that opens the named tour on any route. A "?" button or the account menu asks for a tour by setting that same parameter.

## Key elements
- `open(tourId)`: calls `startTour` and catches failures, such as a driver.js chunk that fails to load. It logs them with `warn('tours', ...)` and returns `false`, so a watcher never throws.
- `requestedTour()`: returns `route.query.tour` only if it is a single string. It returns `undefined` when the parameter is absent or repeated.
- `abilitiesLoaded()`: true when `session.tenantAbility.rules` is non-empty. Abilities arrive shortly after the viewer, and the nav that holds the tour anchors renders from them.
- Replay watcher (on `requestedTour`):
  - Does nothing when the parameter is missing or `readToursEnabled()` is false.
  - Otherwise it first removes `tour` from the query with `router.replace`, then opens the tour if `isKnownTour(tourId)`.
  - An unknown id is ignored silently.
  - Failures are logged.
- Welcome watcher (on viewer id, `abilitiesLoaded()` and route name): opens `WELCOME_TOUR_ID` only when all of these hold:
  - tours are enabled;
  - `TOURS[WELCOME_TOUR_ID].auto` is set;
  - there is a viewer and abilities are loaded;
  - the route is not `SIGN_IN_ROUTE_NAME`;
  - no `?tour=` is pending;
  - `hasSeen(WELCOME_TOUR_ID)` is false.

Both watchers use `{ immediate: true, flush: 'post' }`.

## Relationships
- `src/infrastructure/utils/logger.ts`: provides `warn`, which `open` uses for failed starts and the replay watcher uses for failed replays.

## Notes
- `flush: 'post'` runs the watchers after the DOM updates, so the tour's anchors are on screen when it starts.
- The `?tour=` parameter is removed before the tour opens, so a reload does not reopen it and the address bar and history stay clean.
- The welcome watcher skips opening while a `?tour=` request is pending, so a replay request takes precedence over the first-sign-in tour.
- The welcome tour's "once" behaviour relies on `hasSeen` from `useTour`. This file does not record it.
- The `void open(...)` call carries an eslint-disable for no-floating-promises. This is safe because `open` catches and logs its own errors.
