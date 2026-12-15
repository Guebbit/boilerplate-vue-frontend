---
source: src/app/router/anchor.ts
source_sha256: e1f6dcea741e967df57ae7202a8b86bf9f4302332ec3bf5ff87d69f928d80620
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-14T09:51:51.686718+00:00
model: claude-code:claude-sonnet-5-5
---

# src/app/router/anchor.ts

## Purpose
Provides a helper that waits for the element named by a link's `#fragment` to appear in the DOM. Lazy components (a slot's item, a chunk loaded on first visit) render after the route does, so the router's scroll-to-fragment would otherwise find nothing.

## Key elements
- `ANCHOR_WAIT_MS` — default wait of 3000 ms. It is meant to be long enough for a lazy chunk on a slow connection, and short enough that a fragment naming nothing stops watching the page.
- `waitForAnchor(hash, timeoutMs = ANCHOR_WAIT_MS): Promise<boolean>` — resolves `true` once an element whose id matches `hash` (minus the leading `#`) exists, or `false` if the timeout elapses first. A `false` result means the viewport should be left alone.

## Relationships
No graph neighbors. The file imports nothing and relies only on browser globals (`document`, `MutationObserver`, `setTimeout`).

## Notes
- If the element already exists, the promise resolves `true` immediately, with no observer or timer created.
- Otherwise a `MutationObserver` on `document.body` (`childList` + `subtree`) re-checks on each mutation. It uses no polling. On success or timeout it disconnects the observer, and on success it also clears the timer.
- `hash` must include the leading `#`, which is stripped with `slice(1)`.
- The lookup uses `getElementById` rather than `querySelector` on purpose. A fragment such as `#1abc` is a valid id but an invalid selector. The `unicorn/prefer-query-selector` lint rule is disabled on that line for this reason.
