---
source: tests/unit/app/router/anchor.spec.ts
generated_at: 2026-12-15T05:29:30.076429+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/app/router/anchor.spec.ts

## Purpose
Vitest unit tests for `waitForAnchor` from `src/app/router/anchor.ts` (imported via the `@/app/router/anchor.ts` alias). The function resolves `true` as soon as the element named by a URL fragment (e.g. `#id`) exists in the page, including when a lazy component adds it later. It resolves `false` once the wait times out. The tests run against the test environment's `document`.

## Key elements
- `addElement(id)`: test helper that creates an `<li>` with the given id and appends it to `document.body`.
- `afterEach` hook: restores real timers (`vi.useRealTimers()`) and clears `document.body` with `replaceChildren()`, so tests stay isolated.
- `describe('waitForAnchor')` cases:
  - **Already present**: the promise resolves `true` for an element already in the page.
  - **Added later**: the call is made before the element exists. A `<ul>` wrapper is then appended and `<li id="late">` is inserted into it via `innerHTML`. The promise resolves `true`, which covers nested insertions.
  - **Timeout**: with fake timers, `waitForAnchor('#never', 3000)` is called. An unrelated element is added, then the timers advance 3000 ms. The promise resolves `false`. The second argument is the timeout in ms.
  - **Invalid selector id**: `#1abc` is not a valid CSS id selector, but the call still resolves `true` for an element with id `1abc`.

## Relationships
The only dependency is `waitForAnchor` in `src/app/router/anchor.ts`. No graph neighbors are listed for this file.

## Notes
- The "added later" and "already present" tests use real timers and rely on the function noticing DOM changes. The test itself doesn't show how it does this.
- The timeout test adds an unrelated element (`other`) before advancing time. This checks that unrelated DOM changes don't resolve the promise as `true`.
- The `#1abc` case shows that the function must not pass the fragment straight to a selector API that would throw on such ids.
