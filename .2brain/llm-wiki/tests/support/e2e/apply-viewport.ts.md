---
source: tests/support/e2e/apply-viewport.ts
source_sha256: 0d32d68955ecdf1a84ffe2d4543c5c4441367ae0633ca79a147ef73cf2416898
context_sha256: bd64916aa0881a2da36ce97e8d480a762349ce310bb13ae105a66447df0534e3
generated_at: 2026-12-29T05:14:14.277499+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/support/e2e/apply-viewport.ts

## Purpose
Provides a single Cypress helper, `applyViewport`, that lays the app out at a named device size and configures touch input to match. It exists as the one seam for viewport changes, so specs and sweeps don't each set size and input mode themselves. It also verifies the page actually received the requested size.

## Key elements
- `applyViewport(name: ViewportName): void`: looks up `width`, `height` and `touch` in `VIEWPORTS[name]`, then:
  - calls `cy.viewport(width, height)`;
  - calls `cy.enableTouch()` if the entry's `touch` flag is set, otherwise `cy.resetTouch()`;
  - asserts via `cy.window({ log: false })` that `[win.innerWidth, win.innerHeight]` deep-equals `[width, height]`. The assertion message is `viewport <name>`.

## Relationships
- Imports `VIEWPORTS` and the `ViewportName` type from `scripts/e2e/viewports.ts`, which defines the available device entries (width, height, touch).
- Neighbors in `tests/e2e/specs/` (`consent`, `keyboard`, `layout-checks`, `nav-current`, `touch`), `src/modules/notes/tests/e2e/note.cy.ts`, and the support files `a11y-sweep.ts`, `action-table.ts`, `sweep-state.ts` and `visual-sweep.ts` sit next to it in the dependency graph. They are presumably its consumers, but this file's content doesn't show how each uses it.

## Notes
- `cy.enableTouch()` and `cy.resetTouch()` are not defined here. They must be registered elsewhere, as custom commands or from a plugin.
- The size check exists because a clamped window would otherwise cause failures far from the cause. Cypress scales the app iframe when the window is smaller than the viewport, but the page still reports the viewport's size. A mismatch therefore means the viewport did not apply.
- The check is `cy.window` inside `.then`, so it runs in the Cypress command queue and should be called from within a test or hook.
