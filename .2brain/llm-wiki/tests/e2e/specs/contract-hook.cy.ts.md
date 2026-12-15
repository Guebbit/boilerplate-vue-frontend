---
source: tests/e2e/specs/contract-hook.cy.ts
source_sha256: 7d92d436764657e22c6a32ae364a9043e0cf7c40d686aeceec54c4382214b4d2
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-14T11:43:11.918433+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/e2e/specs/contract-hook.cy.ts

## Purpose
A Cypress positive control for the global `[contract]` hook defined in `tests/support/e2e/commands.ts`. A hook that never fires looks the same as a suite with no drift. This spec plants a contract-mismatch message on the page's `console.error` and requires the running test to fail on it. The spec catches that failure and treats it as the pass.

## Key elements
- `describe('Contract hook')` with one test, `fails the running test when the page logs a contract mismatch`. It uses the `done` callback.
- `expectContractFailure(error)` is the shared handler. It asserts `error.message` contains `[contract]`, calls `done()`, and returns `false` so Cypress doesn't fail the test again.
- `cy.on('fail', ...)` and `cy.on('uncaught:exception', ...)` both register that handler. The page's `setTimeout` throws, and Cypress reports that as an uncaught exception, not a failed command. Either path leads to the same check.
- The `cy.window().then(...)` step returns a `Cypress.Promise`. It calls `win.console.error('[contract] X does not match the schema')`, then resolves from `win.setTimeout(resolve, 500)`.
- The trailing `cy.then(...)` calls `done(new Error('the hook let a [contract] mismatch on console.error pass'))`. It is only reached if the hook did not fire, so it marks the failure case.

## Relationships
The graph lists no neighbors, and the file has no imports. It visits `/en` on the running app. Its comments say it is modeled on `layout-checks`.

## Notes
- The header says `// requires-module: none`.
- The test relies on timer ordering. The promise resolves from a page timer queued after the hook's own. By the time it settles, the hook's deferred throw has already run. Reaching the final `cy.then` therefore means the hook never threw.
- The test passes only when the `[contract]` error is raised. If the hook is removed or broken, the test fails.
