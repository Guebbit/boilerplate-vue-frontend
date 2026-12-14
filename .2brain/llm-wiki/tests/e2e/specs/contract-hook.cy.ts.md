---
source: tests/e2e/specs/contract-hook.cy.ts
generated_at: 2026-12-14T08:43:54.653445+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/e2e/specs/contract-hook.cy.ts

## Purpose
A Cypress positive control for the global `[contract]` hook defined in `tests/support/e2e/commands.ts`. A hook that never fires looks the same as a suite with no drift, so this spec deliberately logs a contract-mismatch line on the page's `console.error` and requires the running test to fail on it. The test catches that failure and treats it as the pass.

## Key elements
- `describe('Contract hook')` with one test (using a `done` callback): "fails the running test when the page logs a contract mismatch".
- `expectContractFailure(error)`: handler that asserts `error.message` contains `[contract]`, calls `done()`, and returns `false` so Cypress does not propagate the failure.
- `cy.on('fail', ...)` and `cy.on('uncaught:exception', ...)`: both register the same handler. The page's own `setTimeout` throws, which Cypress reports as an uncaught exception rather than a failed command, so either path must lead to the same check.
- `cy.window().then(...)`: returns a `Cypress.Promise` that calls `win.console.error('[contract] X does not match the schema')`, then resolves via `win.setTimeout(resolve, 500)`.
- Final `cy.then(...)`: calls `done(new Error(...))` if reached, meaning the hook let the mismatch pass.

## Relationships
No graph neighbors. The spec exercises the global `[contract]` hook (referenced in its header comment as living in `tests/support/e2e/commands.ts`) and visits the app at `/en`. A comment also notes that the same two-path failure check is used in `layout-checks`.

## Notes
- The first line, `// requires-module: none`, marks the spec as needing no module.
- Timing matters. The resolve timer is queued after the hook's own timer, so the hook's deferred throw has already run by the time the promise settles. Reaching the final `cy.then` therefore means the hook never fired.
- The test only passes when the failure occurs. A passing run means the hook works.
