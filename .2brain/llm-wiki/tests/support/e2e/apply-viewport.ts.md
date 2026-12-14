---
source: tests/support/e2e/apply-viewport.ts
source_sha256: 0d32d68955ecdf1a84ffe2d4543c5c4441367ae0633ca79a147ef73cf2416898
context_sha256: 59ed1023a97c9066384b116cc46bebc0062d3ee44d63ffb2fc54ad71d27a78e6
generated_at: 2026-12-14T08:46:35.647638+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/support/e2e/apply-viewport.ts

## Purpose
Provides a single Cypress helper, `applyViewport`, that lays the app out at a named device size and as that device's input type (touch or not). It is the one place specs set viewport size, and it verifies the page actually received the size so a clamped window fails here rather than at some later assertion.

## Key elements
- `applyViewport(name: ViewportName): void` — looks up `{ width, height, touch }` in `VIEWPORTS[name]` and then:
  - calls `cy.viewport(width, height)`;
  - calls `cy.enableTouch()` if `touch` is set, otherwise `cy.resetTouch()`;
  - asserts via `cy.window({ log: false })` that `[win.innerWidth, win.innerHeight]` deep-equals `[width, height]`, with the message `viewport <name>`.

## Relationships
- Imports `VIEWPORTS` and the `ViewportName` type from `scripts/e2e/viewports.ts`, which defines the named device entries (width, height, `touch`).
- Graph neighbors include the specs `keyboard.cy.ts`, `layout-checks.cy.ts`, `nav-current.cy.ts` and `touch.cy.ts`, plus the support modules `a11y-sweep.ts`, `action-table.ts`, `sweep-state.ts` and `visual-sweep.ts`. They sit next to this file in the dependency graph, and this file is the shared seam for choosing a viewport. The file's content shows no calls into any of them.

## Notes
- `enableTouch` and `resetTouch` are custom Cypress commands. They are not defined in this file, so they must be registered elsewhere.
- Cypress scales the app iframe when the window is smaller than the viewport, but the page still reports the viewport's size. A mismatch in the `innerWidth`/`innerHeight` check therefore means the viewport did not apply.
- `cy.window` is called with `log: false`, so the check does not add a command-log entry. The `expect` assertion still runs.
