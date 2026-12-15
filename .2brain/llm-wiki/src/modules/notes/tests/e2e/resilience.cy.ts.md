---
source: src/modules/notes/tests/e2e/resilience.cy.ts
source_sha256: eb5639324d5ca8765fecd7662a3f804f127adc21ed76818551594e125b1491a6
context_sha256: b16aed7059b08b112c54efd3bf21ba0f56b1376d27ca88139961362ec28725fa
generated_at: 2026-12-14T10:54:00.818249+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/notes/tests/e2e/resilience.cy.ts

## Purpose
Cypress e2e spec that holds the notes module's share of the shell's central resilience sweep (`tests/e2e/specs/resilience.cy.ts`). It checks that the notes list, detail, edit and public pages render, log nothing unexpected, and fit the viewport. Per its header comment, it names no value, for the reason the central file gives.

## Key elements
- `EDITOR_PUBLISHED` (`65e1a0000000000000000e01`): the editor's seeded published note, used for the detail and edit routes.
- `ADMIN_PUBLISHED` (`65e1a0000000000000000e04`): the admin's seeded published note, read by the public page.
- `describe('the note pages render whatever they hold')`: the top-level suite.
  - **As the editor**: `beforeEach` visits `/en`, calls `cy.restore()`, then `cy.loginAs('editor')`. Three tests then check:
    - `/en/notes`, waiting for `#notes-list-page`
    - `/en/notes/<EDITOR_PUBLISHED>`, waiting for `#note-target`
    - `/en/notes/<EDITOR_PUBLISHED>/edit`, waiting for `#note-edit-page`
  - **As a guest**: visits `/en`, calls `cy.restore()` without logging in, then checks `/en/notes/published/<ADMIN_PUBLISHED>` against `#note-published-page`.

## Relationships
- Imports `assertRouteIsHealthy` from `tests/support/e2e/resilience.ts`. Every test delegates to it, passing a route and the selector of the page's root element.

## Notes
- The spec relies on the custom Cypress commands `cy.restore()` and `cy.loginAs()`, which are defined elsewhere and not shown here.
- Each test starts with `cy.visit('/en')` followed by `cy.restore()`, so seeded data is reset before each test.
- The hard-coded ObjectId-style IDs depend on the seed data. If the seed changes, these constants must change with it.
