---
source: src/modules/notes/tests/e2e/note.visual.cy.ts
source_sha256: 275e29e3d5b64c70dea6608bebf38076b17ae33e53c26803cc8c2e455716b48c
context_sha256: 1dc013d72030c971afe80bf9cc359259eb0933741b0c49fe4960d8397bf25e10
generated_at: 2026-12-14T10:53:50.976486+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/notes/tests/e2e/note.visual.cy.ts

## Purpose
Cypress visual-regression spec for the note module. It declares the routes to screenshot and hands them to the shared `sweepVisual` helper. It covers the note list and detail pages as the demo editor, and the public published page as a guest. It relies on the backend's demo scenario to seed the pinned note ids.

## Key elements
- `EDITOR_PUBLISHED` (`65e1a0000000000000000e01`): the editor's seeded published note, used for the detail route.
- `ADMIN_PUBLISHED` (`65e1a0000000000000000e04`): the admin's seeded published note, which the public page reads.
- `sweepVisual('note', [...], 'editor')`: runs as the `editor` user over two routes:
  - `list`: `/en/notes`, waits on `#notes-list-page`.
  - `detail`: `/en/notes/<EDITOR_PUBLISHED>`, waits on `#note-target`.
- `sweepVisual('note-public', [...])`: no role argument, so it runs as a guest. It has one route, `published`: `/en/notes/published/<ADMIN_PUBLISHED>`, waits on `#note-published-page`.

Each route is a tuple of `[name, path, selector]`.

## Relationships
- Imports `sweepVisual` from `tests/support/e2e/visual-sweep.ts`. That helper does the actual sweep and screenshot comparison. This file only supplies the suite name, the route tuples and an optional role.

## Notes
- This spec is not part of `npm run complete`. Run it with `npm run test:e2e:visual`.
- Re-record baselines with `npm run test:e2e:visual:update`, and only after looking at the diff image.
- Baselines are recorded only inside the pinned image.
- The hard-coded ids must match what the backend demo scenario seeds. If the seed changes, update them here.
