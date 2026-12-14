---
source: tests/unit/app/router/announcer.spec.ts
source_sha256: ecc8102d7eb54f9a66958265539c6a4e4f3f0b7582d86bf07b2092bf574fdf52
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-14T08:58:26.448833+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/app/router/announcer.spec.ts

## Purpose
Vitest unit tests for `src/app/router/announcer.ts`, which holds the router's one-shot "focus main content" request and the live-region route title. The file exists mainly to pin down the ordering inside `consumeMainFocus` and the repeated-title behaviour of `announceRouteChange`, both of which affect screen-reader and keyboard accessibility.

## Key elements
- `mountMainLandmark()` — helper that sets `document.body` to `<main data-main-content tabindex="-1">` and returns the element plus a `vi.spyOn(main, 'focus')` spy. The `tabindex="-1"` mirrors `<v-main>`; without it `focus()` would be a silent no-op.
- `beforeEach` — empties the body, resets `routeAnnouncement.value` to `''`, and calls `consumeMainFocus()` to drain the module-level pending flag so tests don't leak into each other.
- `announceRouteChange` tests:
  - The live region is cleared synchronously, and the title is set once the returned promise settles.
  - Announcing the same title twice still mutates the live region (observed sequence `['Products', '', 'Products']`). A same-value ref assignment is a reactivity no-op and would leave a screen reader silent.
- `MAIN_CONTENT` test — the selector matches only the element carrying `data-main-content`.
- `consumeMainFocus` tests:
  - Returns `false` and does not focus when nothing was requested.
  - After `requestMainFocus()`, returns `true` and calls `focus({ preventScroll: true })`, making the landmark `document.activeElement`. `preventScroll` stops the page jumping after the router restores scroll position.
  - One-shot: a second call returns `false`, and `focus` is called only once.
  - If the landmark is not in the DOM, it returns `false` but keeps the request pending, so a later call once the landmark is mounted returns `true` and focuses once.

## Relationships
Tests the exports `MAIN_CONTENT`, `announceRouteChange`, `consumeMainFocus`, `requestMainFocus` and `routeAnnouncement` from `@/app/router/announcer`. It has no other graph neighbors.

## Notes
- The pending flag is cleared only AFTER the landmark lookup. `requestMainFocus` is called in the router's `afterEach` while the old page's `<v-main>` is still mounted and the new one has not rendered yet, so the first consumer may legitimately find no landmark.
- Because the flag is module state, tests must drain it (done in `beforeEach`) to stay independent.
