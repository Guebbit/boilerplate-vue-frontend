---
source: src/app/router/announcer.ts
source_sha256: b2a474138ebcc95cd86b87eecbb43d7a813dae802d263d3bb8c9d3b9d56144b5
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-14T08:04:05.087709+00:00
model: claude-code:claude-sonnet-5-5
---

# src/app/router/announcer.ts

## Purpose
Holds small router-owned state for accessibility: the last navigation's page title (rendered in a visually-hidden live region so screen-reader users hear page changes, WCAG 4.1.3) and a one-shot flag for moving focus to the main landmark after a real page change. It is kept as module-level state rather than in a store because only the router writes it and the layout reads it.

## Key elements
- `routeAnnouncement` — a `ref('')` containing the text the route announcer should say. The app root renders it inside a visually-hidden `role="status"` region.
- `announceRouteChange(title)` — clears `routeAnnouncement`, then sets it to `title` in a `nextTick`. Returns the `nextTick` promise so callers can wait for the announcement to land.
- `MAIN_CONTENT` — the selector `'main[data-main-content]'`, matching the layout's `<v-main data-main-content>`.
- `requestMainFocus()` — sets an internal `mainFocusPending` flag, requesting focus on the main landmark once the next page is in the DOM.
- `consumeMainFocus()` — if the flag is set and the main element exists, clears the flag, focuses it with `preventScroll: true`, and returns `true`. Otherwise returns `false`.

## Relationships
No graph neighbors are listed, so no dependency-graph interactions are documented. The file imports only `nextTick` and `ref` from `vue`. According to its comments, the router calls it (focus request in `afterEach`, title publishing) and the app's layout reads its state.

## Notes
- The clear-then-set pattern in `announceRouteChange` is deliberate. Repeating the same string, or setting two values within one tick, would not mutate the live region's DOM twice, so a screen reader would stay silent.
- Focus handling is split in two because `afterEach` fires before the new view's content has rendered into `<v-main>`. `requestMainFocus` records the request, and `consumeMainFocus` is meant to be called a tick later.
- If `main` is not found, `consumeMainFocus` leaves the flag set, so a later call can still succeed.
- `mainFocusPending` is plain module state, not reactive.
