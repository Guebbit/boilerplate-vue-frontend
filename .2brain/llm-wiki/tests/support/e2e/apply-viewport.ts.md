---
source: tests/support/e2e/apply-viewport.ts
source_sha256: 0d32d68955ecdf1a84ffe2d4543c5c4441367ae0633ca79a147ef73cf2416898
context_sha256: dfe20aa5064ef93d197c7d96794418f3300f111e805ce858bc4cd6585eb66850
generated_at: 2026-12-14T11:55:55.987813+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/support/e2e/apply-viewport.ts

## Purpose
Cypress support helper that lays the app out at a named device size and as that device's input type. It is the single place tests set viewport size, so every spec gets the same size assertion and touch setup.

## Key elements
- `applyViewport(name: ViewportName): void`: the only export.
  - Looks up `width`, `height` and `touch` in `VIEWPORTS[name]`.
  - Calls `cy.viewport(width, height)`.
  - Calls `cy.enableTouch()` if `touch` is set, otherwise `cy.resetTouch()`.
  - Reads `win.innerWidth` and `win.innerHeight` through `cy.window({ log: false })`. It asserts they deep-equal `[width, height]`, with the message `viewport <name>`.

## Relationships
- Imports `VIEWPORTS` and the `ViewportName` type from `scripts/e2e/viewports.ts`. That file defines the available sizes and their `touch` flags.
- The graph lists these files as neighbors. They are `keyboard.cy.ts`, `layout-checks.cy.ts`, `nav-current.cy.ts`, `touch.cy.ts`, `entity-translations-core.cy.ts`, and the support modules `a11y-sweep.ts`, `action-table.ts`, `sweep-state.ts` and `visual-sweep.ts`. The file content does not show how each one uses it, but the module exists so specs and sweeps can set a viewport through one function.

## Notes
- The assertion is there because a clamped window would otherwise cause failures far from the cause. Cypress scales the app iframe when the window is smaller than the viewport, but the page still reports the viewport's size. A mismatch therefore means the viewport did not apply.
- The `touch` flag is always applied in one direction or the other, so touch emulation does not carry over from an earlier test.
- `cy.enableTouch` and `cy.resetTouch` are custom Cypress commands that are not defined in this file.
