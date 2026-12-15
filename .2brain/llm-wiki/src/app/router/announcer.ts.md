---
source: src/app/router/announcer.ts
source_sha256: b2a474138ebcc95cd86b87eecbb43d7a813dae802d263d3bb8c9d3b9d56144b5
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-14T09:52:02.115054+00:00
model: claude-code:claude-sonnet-5-5
---

# src/app/router/announcer.ts

## Purpose
Holds small router-owned state for accessibility. It tracks the last navigation's page title for a visually-hidden live region, so screen-reader users hear page changes (WCAG 4.1.3). It also holds a one-shot flag for moving focus to the main landmark after a real page change. It is deliberately a module-level ref and flag rather than a store, because only the router writes this state and a single layout component reads it.

## Key elements
- `routeAnnouncement` — a `ref('')` holding the title to announce. Per the comments, it is rendered inside a visually-hidden `role="status"` region.
- `announceRouteChange(title)` — sets `routeAnnouncement` to `''`, then sets it to `title` inside `nextTick`. This forces two separate DOM mutations even when the title repeats. It returns the `nextTick` promise so callers can await the announcement.
- `MAIN_CONTENT` — the selector `'main[data-main-content]'`, which matches the main landmark element in the layout.
- `requestMainFocus()` — sets the module-private `mainFocusPending` flag.
- `consumeMainFocus()` — if the flag is set and the main element exists, clears the flag and calls `focus({ preventScroll: true })` on it, then returns `true`. Otherwise it returns `false`.

## Relationships
No graph neighbors are listed, and the file imports only `nextTick` and `ref` from `vue`. Its comments describe the intended callers: the router calls `requestMainFocus` in `afterEach`, and `consumeMainFocus` runs a tick later to do the actual focus move.

## Notes
- Clearing before setting is needed because assigning an identical string is a reactivity no-op, and two assignments in the same tick collapse into one DOM patch. Without the clear, a screen reader would stay silent on repeated titles.
- `requestMainFocus` and `consumeMainFocus` are split because `afterEach` fires before the new view has rendered into `<v-main>`. The flag survives until a later tick, when `consumeMainFocus` runs.
- `consumeMainFocus` leaves the flag set if `<main>` isn't found, so it can be retried.
- The focus call assumes `<main>` is focusable (for example, via `tabindex`). The file does not set this.
