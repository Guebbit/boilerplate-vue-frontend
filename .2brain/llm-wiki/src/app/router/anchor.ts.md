---
source: src/app/router/anchor.ts
source_sha256: e1f6dcea741e967df57ae7202a8b86bf9f4302332ec3bf5ff87d69f928d80620
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-14T08:03:54.645472+00:00
model: claude-code:claude-sonnet-5-5
---

# src/app/router/anchor.ts

## Purpose
Provides a helper that waits for the element named by a link's `#fragment` to appear in the DOM. Lazy components (a slot's item, a chunk loaded on first visit) render after the route does, so the router's scroll would otherwise find nothing to scroll to.

## Key elements
- `ANCHOR_WAIT_MS` — default wait of 3000 ms. Meant to be long enough for a lazy chunk on a slow connection, but short enough that a fragment naming nothing stops watching the page.
- `waitForAnchor(hash, timeoutMs = ANCHOR_WAIT_MS)` — returns `Promise<boolean>`.
  - `hash` is a route's `hash`, including the leading `#`.
  - Resolves `true` as soon as an element with that id exists. If it already exists, it resolves immediately.
  - Otherwise it observes `document.body` with a `MutationObserver` (`childList` + `subtree`) and resolves `true` when the element appears.
  - Resolves `false` when the timeout expires. The doc comment says `false` leaves the viewport alone.
  - Both the observer and the timer are cleaned up on either outcome.

## Relationships
No graph neighbors. The file has no imports and is self-contained. It relies only on browser globals (`document`, `MutationObserver`, `setTimeout`).

## Notes
- It uses `document.getElementById(hash.slice(1))` rather than `querySelector`, because a fragment like `#1abc` is a valid id but an invalid selector. An eslint-disable for `unicorn/prefer-query-selector` covers this.
- It watches for DOM mutations rather than polling.
- The promise never rejects. A missing element yields `false`.
- It assumes `hash` starts with `#` and strips the first character without checking.
- It must run in a browser-like environment, since it reads `document.body` directly.
