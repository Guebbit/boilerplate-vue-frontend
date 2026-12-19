---
source: tests/unit/app/router/anchor.spec.ts
generated_at: 2026-12-19T06:34:13.100350+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/app/router/anchor.spec.ts

## Purpose
Unit tests for `waitForAnchor` from `src/app/router/anchor.ts`. The function takes a fragment selector (such as `#late`) and resolves `true` once a matching element is in the page, even if a lazy component adds it later. It resolves `false` if the wait runs out first.

## Key elements
- **`addElement(id)`**: test helper. It creates an `<li>` with the given id and appends it to `document.body`.
- **`afterEach` cleanup**: restores real timers (`vi.useRealTimers()`) and empties the body (`document.body.replaceChildren()`).
- **`describe('waitForAnchor')`** has four cases:
  - **Already present**: the element exists before the call, and the promise resolves `true`.
  - **Added later**: the call is made first. A `<ul>` wrapper is then appended and `<li id="late">` is injected into it with `innerHTML`. The promise resolves `true`, so nested late additions are detected.
  - **Timeout**: uses fake timers and `waitForAnchor('#never', 3000)`. An unrelated element (`other`) is added, then the timers advance 3000 ms. The promise resolves `false`.
  - **Invalid selector**: the id `1abc` is not a valid CSS id selector as written, yet `waitForAnchor('#1abc')` still resolves `true`.

## Relationships
This file has no graph neighbors. It imports only `waitForAnchor`, the code under test, through the `@/app/router/anchor.ts` alias. The tests use Vitest and the DOM `document`, and they run in a DOM environment.

## Notes
- The second argument of `waitForAnchor` is the timeout in milliseconds. The tests don't show its default.
- Each test returns its `expect(...).resolves` assertion so Vitest awaits it.
- The timeout test calls `waitForAnchor` before adding the unrelated element and advancing the clock. So the test also checks that adding a non-matching element does not resolve the wait.
