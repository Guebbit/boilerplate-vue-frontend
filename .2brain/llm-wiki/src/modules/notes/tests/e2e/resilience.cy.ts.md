---
source: src/modules/notes/tests/e2e/resilience.cy.ts
source_sha256: b3674ab7041712c48cabed930cfdf91c52aec6777bdb7461b933c08ce573a3df
context_sha256: b16aed7059b08b112c54efd3bf21ba0f56b1376d27ca88139961362ec28725fa
generated_at: 2026-12-14T08:22:18.336902+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/notes/tests/e2e/resilience.cy.ts

## Purpose
Cypress end-to-end spec that covers the notes module's share of the shell's resilience sweep (`tests/e2e/specs/resilience.cy.ts`). It checks that the note list, detail, edit and public pages render, log nothing unexpected, and fit the viewport. Per its header comment, it names no value, for the reason the central file gives.

## Key elements
- `PUBLISHED` – id of the seeded published note (`65e1a0000000000000000e01`), used for the detail and edit routes.
- `WELCOME` – id of the seeded welcome note (`65e1a0000000000000000e04`), which the public page reads.
- Signed-in suite (`beforeEach`: `cy.visit('/en')`, `cy.restore()`, `cy.loginAs('admin')`) with three tests:
  - list: `/en/notes`, waits on `#notes-list-page`
  - detail: `/en/notes/<PUBLISHED>`, waits on `#note-target`
  - edit form: `/en/notes/<PUBLISHED>/edit`, waits on `#note-edit-page`
- Guest test: visits `/en`, calls `cy.restore()` and does not log in. It then checks `/en/notes/published/<WELCOME>` against `#note-published-page`.

## Relationships
- Imports `assertRouteIsHealthy` from `tests/support/e2e/resilience.ts`. Every test delegates to it with a route and a selector for the page's root element. That helper does the actual health checks.

## Notes
- Tests depend on seeded data (the fixed note ids above), which `cy.restore()` resets before each test.
- All routes use the `/en` locale prefix.
