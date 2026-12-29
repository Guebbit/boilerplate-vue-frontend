---
source: tests/support/e2e/apply-viewport.ts
source_sha256: 0d32d68955ecdf1a84ffe2d4543c5c4441367ae0633ca79a147ef73cf2416898
context_sha256: d25df695c7bc1eab8465f9a448dbc1ff6ef9d52364a3707ab8252ae5a797d0a1
generated_at: 2026-12-29T06:16:04.135781+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/support/e2e/apply-viewport.ts

## Purpose
Provides `applyViewport`, the single Cypress helper for laying out the app at a named device size. It sets the viewport, switches touch emulation to match the device, and checks that the page actually received the requested size, so a clamped window fails here and not somewhere unrelated later.

## Key elements
- `applyViewport(name: ViewportName): void`: looks up `{ width, height, touch }` in `VIEWPORTS[name]` and does the following:
  - Calls `cy.viewport(width, height)`.
  - Calls `cy.enableTouch()` if `touch` is true, otherwise `cy.resetTouch()`.
  - Reads `win.innerWidth` and `win.innerHeight` through `cy.window({ log: false })`. It asserts they deep-equal `[width, height]`, with the message `viewport <name>`.

## Relationships
- Imports `VIEWPORTS` and the `ViewportName` type from `scripts/e2e/viewports.ts`. That file is the source of truth for device names, dimensions and the `touch` flag.
- Neighbors that sit in the dependency graph with it, and so presumably call or share this seam, are:
  - Specs: `registration.cy.ts`, `two-factor.cy.ts`, `entity-translations-core.cy.ts`, `note.cy.ts`, `consent.cy.ts`, `ac28-my-no-counts-here-too.cy.ts`, `keyboard.cy.ts`, `layout-checks.cy.ts`, `nav-current.cy.ts` and `touch.cy.ts`.
  - Support modules: `a11y-sweep.ts`, `action-table.ts`, `sweep-state.ts` and `visual-sweep.ts`.

## Notes
- `cy.enableTouch()` and `cy.resetTouch()` are not defined in this file. They must be registered elsewhere as Cypress custom commands.
- Cypress scales the app iframe when the window is smaller than the viewport, but the page still reports the viewport's size. So the `innerWidth`/`innerHeight` check fails only when the viewport did not apply.
- The function queues Cypress commands and returns nothing. Call it inside a test or hook, not as an awaited value.
