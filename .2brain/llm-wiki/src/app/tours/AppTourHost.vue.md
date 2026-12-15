---
source: src/app/tours/AppTourHost.vue
source_sha256: 4367c3d2621dd0f66d07c0a20975bee7993fcd68ee0f3756353b96f3de06877a
context_sha256: 2432c1cab85807e82accd10ae11676fa13e38353152032c575375c1b001dd3e6
generated_at: 2026-12-14T09:52:58.161957+00:00
model: claude-code:claude-sonnet-5-5
---

# src/app/tours/AppTourHost.vue

## Purpose
A render-nothing Vue component (`<span hidden />`) that decides when an onboarding tour opens. It handles two triggers: the first sign-in on a browser opens the `welcome` tour once, and a `?tour=<id>` query parameter opens that tour on any route. The "?" button and the account menu use the same parameter to request a tour.

## Key elements
- **`requestedTour()`**: returns `route.query.tour` if it is a single string, otherwise `undefined` (absent or repeated).
- **`abilitiesLoaded()`**: true when `session.tenantAbility.rules.length > 0`. Abilities arrive shortly after the viewer, and the nav, which holds the tour anchors, renders from them.
- **`open(tourId)`**: calls `startTour` and catches failures, such as a driver.js chunk that fails to load. It logs them with `warn('tours', ...)` and resolves `false`, so nothing throws into a watcher.
- **Replay watcher** (on `requestedTour`, `immediate`, `flush: 'post'`):
  - It does nothing if the parameter is absent or tours are disabled (`readToursEnabled()`).
  - Otherwise it first replaces the route with the query minus `tour`, so the address bar and history stay clean.
  - After that it opens the tour only if `isKnownTour(tourId)`. Unknown ids are ignored silently.
  - Errors are logged.
- **Welcome watcher** (on viewer id, abilities-loaded, route name; `immediate`, `flush: 'post'`): opens `WELCOME_TOUR_ID` automatically. This happens only when all of these hold:
  - tours are enabled;
  - `TOURS[WELCOME_TOUR_ID].auto` is set;
  - a viewer exists and abilities are loaded;
  - the route is not `SIGN_IN_ROUTE_NAME`;
  - no `?tour=` is pending;
  - `hasSeen(WELCOME_TOUR_ID)` is false.

## Relationships
- `src/infrastructure/utils/logger.ts`: supplies `warn`, used to log tours that fail to open or replay.
- Other imports, outside the neighbor list:
  - `runtime-config` (`readToursEnabled`);
  - `session` store (`viewer`, `tenantAbility`);
  - `app/router/navigation` (`SIGN_IN_ROUTE_NAME`);
  - `tours/catalogue` (`isKnownTour`, `TOURS`, `WELCOME_TOUR_ID`);
  - `tours/use-tour` (`startTour`, `hasSeen`).

## Notes
- Both watchers use `flush: 'post'` so they run after the DOM updates, when the tour anchors should be on screen.
- The `?tour=` parameter is removed before the tour opens, so a reload does not reopen it.
- The welcome watcher skips when `?tour=` is present, so an explicit replay request takes priority over the automatic tour.
- Whether the welcome tour has been seen is delegated to `hasSeen` from `useTour`. The file does not show how that is stored.
