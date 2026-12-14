---
source: src/modules/notes/tests/e2e/note.visual.cy.ts
source_sha256: 785fb46fba5ea9815659fbfaf65d98bc639c2f0ac670cc59cc1c5d67eef13057
context_sha256: 1dc013d72030c971afe80bf9cc359259eb0933741b0c49fe4960d8397bf25e10
generated_at: 2026-12-14T08:22:10.310211+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/notes/tests/e2e/note.visual.cy.ts

## Purpose
Cypress visual-regression route list for the note module. It declares which pages to screenshot and hands them to the shared `sweepVisual` helper. It covers the list and detail pages as the admin key, plus the public page as a guest. The backend's demo scenario seeds the pinned note ids.

## Key elements
- `PUBLISHED` – id `65e1a0000000000000000e01`, the seeded published note used for the detail page.
- `WELCOME` – id `65e1a0000000000000000e04`, the seeded welcome note read by the public page.
- `sweepVisual('note', [...], 'admin')` – sweeps two routes as the admin key:
  - `list`: `/en/notes`, waits on `#notes-list-page`
  - `detail`: `/en/notes/<PUBLISHED>`, waits on `#note-target`
- `sweepVisual('note-public', [...])` – sweeps one guest route (no third argument):
  - `published`: `/en/notes/published/<WELCOME>`, waits on `#note-published-page`

## Relationships
- Imports `sweepVisual` from `tests/support/e2e/visual-sweep.ts`. Each route is a `[name, path, selector]` tuple, and the optional third argument sets the role (`'admin'` here).
- Depends on the backend demo scenario seeding the pinned ids.

## Notes
- Not part of `npm run complete`. Run it with `npm run test:e2e:visual`.
- Re-record baselines with `npm run test:e2e:visual:update` only after looking at the diff image.
- Baselines are recorded only inside the pinned image.
- If the seeded ids change in the backend demo scenario, the constants here must change with them.
