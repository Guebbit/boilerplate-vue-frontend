---
source: tests/unit/app/router/anchor.spec.ts
source_sha256: ea1d0554a99488105ed8c3ac4e3db1d7fa4bf90c72044063c2428089ebe4c5d2
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-24T23:27:04.597713+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/app/router/anchor.spec.ts

## Purpose
Vitest unit tests for `waitForAnchor` from `src/app/router/anchor.ts`. The function resolves `true` as soon as the element named by a URL fragment (e.g. `#here`) is in the page, including when a lazy component adds it later. It resolves `false` once the wait runs out. The tests run in a DOM environment (they use `document`).

## Key elements
- `addElement(id)`: test helper. It creates an `<li>` with the given id and appends it to `document.body`.
- `afterEach` cleanup: restores real timers (`vi.useRealTimers()`) and empties the body (`document.body.replaceChildren()`), so tests don't affect each other.
- `describe('waitForAnchor')` cases:
  - **Already present:** an element already in the page resolves `true` at once.
  - **Added later:** the call starts first, then a wrapper `<ul>` is appended and an `<li id="late">` is inserted into it with `innerHTML`. The result resolves `true`, so nested additions are detected.
  - **Timeout:** with fake timers, `waitForAnchor('#never', 3000)` is called and an unrelated element is added. After `advanceTimersByTime(3000)` it resolves `false`. The second argument is the timeout in milliseconds.
  - **Invalid selector:** `#1abc` is not a valid CSS id selector, but the function still resolves `true` for an element with id `1abc`.

## Relationships
This file has no graph neighbors. It imports only `waitForAnchor` from the module under test, `src/app/router/anchor.ts`.

## Notes
- The function takes a fragment string with the leading `#` and an optional timeout. The timeout test uses 3000 ms. The default is not visible here.
- The "late" test depends on the element appearing after the call, and on the wait picking up nested insertions. The test doesn't show how the implementation does this.
- Only the timeout test uses fake timers. The other tests use real timers.
