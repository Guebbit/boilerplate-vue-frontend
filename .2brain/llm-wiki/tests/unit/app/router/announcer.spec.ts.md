---
source: tests/unit/app/router/announcer.spec.ts
source_sha256: ecc8102d7eb54f9a66958265539c6a4e4f3f0b7582d86bf07b2092bf574fdf52
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-14T12:12:46.772274+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/app/router/announcer.spec.ts

## Purpose
Vitest unit tests for `src/app/router/announcer.ts`, the router's accessibility helper. It covers the live-region title announcement and the one-shot "move focus to main content" request. The main concern is the ordering inside `consumeMainFocus`, which decides whether a pending request survives a missing landmark.

## Key elements
- **`mountMainLandmark()`**: test helper. It puts `<main data-main-content tabindex="-1">` into `document.body` and returns the element plus a `vi.spyOn(main, 'focus')` spy. The `tabindex="-1"` is needed because `focus()` on a non-focusable landmark would silently do nothing.
- **`beforeEach`**: empties the body, resets `routeAnnouncement.value` to `''`, and calls `consumeMainFocus()` to drain the module-level pending flag so tests don't leak into each other.
- **`announceRouteChange` tests**:
  - The live region is cleared synchronously, then set to the title once the returned promise settles.
  - Announcing the same title twice still produces `['Products', '', 'Products']`. A same-value ref assignment is a no-op in Vue's reactivity, so the clear step is what makes a screen reader speak the second identical title.
- **`MAIN_CONTENT` test**: the selector matches only the element with the `data-main-content` attribute.
- **`consumeMainFocus` tests**:
  - It returns `false` and does not focus when nothing was requested.
  - After `requestMainFocus()`, it returns `true`, calls `focus({ preventScroll: true })`, and makes the landmark `document.activeElement`. `preventScroll` stops the page jumping back after the router has restored scroll position.
  - It is one-shot: a second call returns `false` and `focus` has been called only once.
  - If the landmark is not in the DOM, it returns `false` but keeps the request pending. Once the landmark is mounted, the next call returns `true` and focuses once.

## Relationships
It imports `MAIN_CONTENT`, `announceRouteChange`, `consumeMainFocus`, `requestMainFocus` and `routeAnnouncement` from `@/app/router/announcer`, which is the only module under test. It has no other graph neighbors.

## Notes
- The pending-focus flag is module state, so the `beforeEach` drain is required for test isolation.
- The "pending survives a missing landmark" test models the router flow described in the comments. The request is made in `afterEach` while the old page's `<v-main>` is still mounted and the new one has not rendered yet. This is why the flag is cleared only after the landmark lookup.
