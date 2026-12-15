---
source: tests/e2e/specs/contract-hook.cy.ts
source_sha256: 7d92d436764657e22c6a32ae364a9043e0cf7c40d686aeceec54c4382214b4d2
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-15T05:24:44.090403+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/e2e/specs/contract-hook.cy.ts

## Purpose
A Cypress positive control for the global `[contract]` hook defined in `tests/support/e2e/commands.ts`. A hook that never fires looks the same as a suite with no drift. This spec deliberately logs a contract-mismatch line to the page's `console.error` and requires the running test to fail on it. It catches that failure and turns it into a pass.

## Key elements
- `describe('Contract hook')` contains one test: `fails the running test when the page logs a contract mismatch`. The test uses Mocha's `done` callback.
- `expectContractFailure(error)` is the shared handler. It asserts that `error.message` contains `[contract]`, calls `done()`, and returns `false` so Cypress doesn't fail the test again.
- `cy.on('fail', ...)` and `cy.on('uncaught:exception', ...)` both register the handler. The page's deferred `setTimeout` throw is reported by Cypress as an uncaught exception rather than a failed command, so both paths need to reach the same check (as in layout-checks).
- `cy.window().then(...)` returns a `Cypress.Promise`. It calls `win.console.error('[contract] X does not match the schema')`, then resolves from `win.setTimeout(resolve, 500)`.
- The final `cy.then(...)` calls `done(new Error('the hook let a [contract] mismatch on console.error pass'))`. It is only reached if the hook never threw, and it makes the test fail in that case.

## Relationships
No graph neighbors, so there are no tracked dependencies on other files.

## Notes
- The header comment `// requires-module: none` marks the spec as not needing any optional module.
- The wait relies on ordering. The promise resolves from a page timer queued after the hook's own, so the hook's deferred throw has already run by the time it settles.
- The test passes only through the `fail` or `uncaught:exception` handlers calling `done()`. Reaching the trailing `cy.then` means the hook is broken.
