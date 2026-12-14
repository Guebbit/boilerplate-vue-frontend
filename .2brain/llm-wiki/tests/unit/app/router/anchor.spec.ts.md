---
source: tests/unit/app/router/anchor.spec.ts
generated_at: 2026-12-14T08:58:20.036740+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/app/router/anchor.spec.ts

## Purpose
Unit tests for `waitForAnchor` from `src/app/router/anchor.ts`. The function takes a fragment selector (e.g. `#here`) and resolves `true` as soon as the named element is in the page, including when a lazy component adds it later. It resolves `false` once the wait runs out.

## Key elements
- **`addElement(id)`**: test helper that creates an `<li>` with the given id and appends it to `document.body`.
- **`afterEach` cleanup**: restores real timers (`vi.useRealTimers()`) and empties the body (`document.body.replaceChildren()`).
- **`describe('waitForAnchor')`** with four cases:
  - Resolves `true` at once for an element already in the page.
  - Resolves `true` for an element added after the call, including one nested inside a wrapper added later (a `<ul>` whose `innerHTML` contains `<li id="late">`).
  - Resolves `false` when nothing carries the id before the timeout. It uses fake timers, a 3000 ms wait passed as the second argument, an unrelated element added meanwhile, and `advanceTimersByTime(3000)`.
  - Accepts an id that is not a valid CSS selector (`#1abc`) and resolves `true`.

## Relationships
The file has no graph neighbors. It only imports `waitForAnchor` from the module under test, `@/app/router/anchor.ts` (the `@` alias maps to the app source, presumably `src`).

## Notes
- Each test returns the `expect(...).resolves` promise instead of using `async/await`.
- The "lazy" test calls `waitForAnchor` before the element exists, then adds the DOM afterwards. This implies the implementation watches for DOM changes, but the test does not show how.
- Only the timeout test uses fake timers. The other tests rely on real timers and resolve without waiting.
- The `#1abc` case shows that a leading digit in the id must not make the lookup fail or throw.
