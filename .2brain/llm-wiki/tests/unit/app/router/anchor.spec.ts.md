---
source: tests/unit/app/router/anchor.spec.ts
generated_at: 2026-12-19T04:38:38.183908+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/app/router/anchor.spec.ts

## Purpose
Vitest unit tests for `waitForAnchor` from `src/app/router/anchor.ts`. The function resolves `true` as soon as the element named by a URL fragment is in the page, even if a lazy component adds it later, and resolves `false` once the wait runs out. These tests pin down that behavior.

## Key elements
- `addElement(id)`: test helper that creates an `<li>` with the given id and appends it to `document.body`.
- `afterEach` hook: restores real timers (`vi.useRealTimers()`) and empties the body (`document.body.replaceChildren()`) so tests stay isolated.
- `describe('waitForAnchor')` cases:
  - **Already present:** an element already in the page makes `waitForAnchor('#here')` resolve `true`.
  - **Added later:** `waitForAnchor('#late')` is called first. A `<ul>` wrapper is then appended and an `<li id="late">` is inserted into it through `innerHTML`. The promise resolves `true`, so nested late additions are detected.
  - **Timeout:** with fake timers, `waitForAnchor('#never', 3000)` is called, an unrelated element (`other`) is added, and the timers advance 3000 ms. The promise resolves `false`. The second argument is the timeout in milliseconds.
  - **Invalid selector:** `waitForAnchor('#1abc')` resolves `true` for an element with id `1abc`. `#1abc` is not a valid CSS selector, so the implementation must handle it.

## Relationships
- Imports `waitForAnchor` through the `@/app/router/anchor.ts` alias, the only module under test.
- Has no graph neighbors.

## Notes
- The tests use the real DOM (`document`), so they need a DOM test environment such as jsdom or happy-dom. The environment is configured elsewhere.
- The tests take the fragment with its leading `#` (for example `'#here'`).
- Only the timeout test uses fake timers. The other tests rely on real timing, and the "added later" test depends on the function noticing DOM changes after the call.
