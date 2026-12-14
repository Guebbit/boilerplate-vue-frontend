---
source: tests/e2e/specs/consent.cy.ts
source_sha256: d02d0b58536922a10c2a3998bca31cf20adb617154f52e4103988e4dbadc8dde
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-14T08:43:45.130271+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/e2e/specs/consent.cy.ts

## Purpose
Cypress end-to-end spec for the analytics consent banner. It verifies that Umami's tracker script is not loaded before the visitor says yes, stays out after a decline, and that the footer's "Privacy choices" link lets the visitor change their answer. It only applies to builds where Umami is configured; otherwise every test skips itself.

## Key elements
- `TRACKER` — selector `script[data-website-id]`, matching the tag Umami's loader injects (identified by the attribute only it sets).
- `beforeEach` — clears cookies, visits `/en`, waits for `#home-page`, and calls `this.skip()` if `[data-test=analytics-consent-banner]` is not in the DOM. Comment notes the global hook answers "denied" for every spec, so this one resets to a first-time-visitor state.
- Test: asks first and loads no tracker — banner visible, `TRACKER` absent.
- Test: Accept — banner disappears, `TRACKER` exists.
- Test: Decline — after clicking decline and reloading, banner stays gone and `TRACKER` is absent.
- Test: withdraw via "Privacy choices" — accept, click `[data-test=privacy-choices-link]`, banner reappears, decline, assert `localStorage['umami.disabled'] === '1'`, reload, `TRACKER` absent.

## Relationships
No graph neighbors. It depends implicitly on the app's `data-test` hooks: `analytics-consent-banner`, `analytics-consent-accept`, `analytics-consent-decline`, `privacy-choices-link`, and the `#home-page` element. It also relies on a global Cypress hook (not shown here) that pre-answers consent as "denied".

## Notes
- Header `// requires-module: none` indicates no module requirement for this spec.
- Skip logic uses `function () { ... this.skip() }` (not an arrow function) so `this` is the Mocha context.
- The decline state is asserted via the `umami.disabled` localStorage key, set to `'1'`.
