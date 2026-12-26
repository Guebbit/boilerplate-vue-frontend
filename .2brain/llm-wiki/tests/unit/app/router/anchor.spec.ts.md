---
source: tests/unit/app/router/anchor.spec.ts
source_sha256: ea1d0554a99488105ed8c3ac4e3db1d7fa4bf90c72044063c2428089ebe4c5d2
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-24T23:51:03.756019+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/app/router/anchor.spec.ts

## Purpose
Vitest unit tests for `waitForAnchor`, imported from `src/app/router/anchor.ts` (via the `@/app/router/anchor.ts` alias). The function resolves `true` as soon as the element named by a URL fragment is in the page (including when a lazy component adds it later), and resolves `false` once the wait times out. These tests pin that behavior.

## Key elements
- `addElement(id)`: test helper that creates an `<li>` with the given id and appends it to `document.body`.
- `afterEach` cleanup: restores real timers (`vi.useRealTimers()`) and clears the body (`document.body.replaceChildren()`).
- `describe('waitForAnchor')` cases:
  - **Already present**: an existing element resolves `true`.
  - **Added later**: the promise is created first, then a `<ul>` wrapper is appended and `<li id="late">` is inserted into it with `innerHTML`. This covers nested insertion, and the promise resolves `true`.
  - **Timeout**: with fake timers, `waitForAnchor('#never', 3000)` is called. An unrelated element (`other`) is added, then the timers advance 3000 ms. The promise resolves `false`. The second argument is the timeout in milliseconds.
  - **Invalid selector**: `'#1abc'` is not a valid CSS id selector, but it still resolves `true` for an element with id `1abc`.

## Relationships
It has no graph neighbors. Its only dependency is `waitForAnchor` from the module under test, `src/app/router/anchor.ts`, imported through the `@/` alias.

## Notes
- Each test returns the `expect(...).resolves` assertion instead of using `await`.
- Only the timeout test uses fake timers. The other tests run on real timers.
- The `#1abc` case shows that the implementation must not rely on a plain `querySelector` with the raw selector. This is inferred from the test, since the implementation isn't shown.
