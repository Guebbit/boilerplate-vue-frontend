---
source: tests/unit/app/router/anchor.spec.ts
generated_at: 2026-12-14T12:12:38.676946+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/app/router/anchor.spec.ts

## Purpose
Vitest unit tests for `waitForAnchor` from `src/app/router/anchor.ts`. The function resolves `true` once the element named by a URL fragment is in the page, even if a lazy component adds it later. It resolves `false` once the wait runs out. These tests pin down that behavior.

## Key elements
- **`addElement(id)`**: Test helper. It creates an `<li>` with the given id and appends it to `document.body`.
- **`afterEach` cleanup**: Restores real timers (`vi.useRealTimers()`) and empties the body (`document.body.replaceChildren()`) so tests don't affect each other.
- **`describe('waitForAnchor')`** has four cases:
  - **Already present**: `waitForAnchor('#here')` resolves `true` for an element already in the page.
  - **Added later**: The call is made before the element exists. A wrapper `<ul>` is then appended and `<li id="late">` is inserted into it with `innerHTML`. The promise resolves `true`, so nested insertions are detected.
  - **Timeout**: With fake timers, `waitForAnchor('#never', 3000)` is called. An unrelated element is added and the timers advance 3000 ms. The promise resolves `false`.
  - **Invalid selector**: `waitForAnchor('#1abc')` resolves `true` for an element with id `1abc`. That id is not a valid CSS id selector.

## Relationships
- Imports only `waitForAnchor` from `@/app/router/anchor.ts` (the `@` alias resolves to `src`). That module is the unit under test, but it is not a graph neighbor of this file.
- Uses `vitest` and the DOM (`document`) provided by the test environment. This file has no graph neighbors.

## Notes
- The second argument to `waitForAnchor` is a timeout in milliseconds, as the `3000` in the timeout test shows. The other tests use the default.
- Tests return the `expect(...).resolves` assertion instead of using `async/await`.
- The timeout test uses fake timers and adds an unrelated element to check that other DOM changes don't resolve the wait early.
