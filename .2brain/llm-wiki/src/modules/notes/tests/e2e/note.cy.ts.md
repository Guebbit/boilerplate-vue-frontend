---
source: src/modules/notes/tests/e2e/note.cy.ts
source_sha256: e594b4a3193da63a8041e29a69f739a084024ee380bed50c79df7779a38d2840
context_sha256: c194cc8f57bff4c4b7369a72fe522c18e4656d3a5868d3088131f949276d0081
generated_at: 2026-12-14T10:53:41.858930+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/notes/tests/e2e/note.cy.ts

## Purpose
Cypress end-to-end spec that drives the real app through the note module's full loop: an editor writes a note, publishes it, and a stranger reads it, with lists narrowing to whoever is asking. It relies on the backend's demo scenario, which seeds the editor three notes (one per status) and the admin one published note. Authoring is staff-only; `roles.cy.ts` covers a customer being turned away.

## Key elements
- `unique()`: builds a per-run unique suffix from the timestamp plus a random number, so specs racing the same backend don't collide.
- `editorNote(title)`: creates a note as the editor through `cy.apiAs('editor', 'POST', '/notes', ...)` and yields its id. It exists because `cy.createNote` always creates as the admin, and an editor can neither see nor edit an admin's note.
- `COVER`: selector `img[alt^="Cover image of"]` for the cover as shown on the note's own pages.
- `describe('Note')`: `beforeEach` visits `/en` and calls `cy.restore()`. It has these groups:
  - **Who sees what**: an editor sees only their own notes, an admin sees everyone's, and the list can be narrowed by status (`Archived`) via `cy.pickOption`.
  - **Write, publish, read** (tagged `@smoke`):
    - Creates a draft through the real form and publishes it. A delayed intercept on `POST **/notes/*/publish` with a double click checks that only one publish request is sent and no status error appears.
    - Opens the public page as the author, then as a stranger after `cy.logout()`, then withdraws (archives) the note as the editor and checks the publication shows "Withdrawn".
    - A seeded draft's public page (`/en/notes/published/65e1a0000000000000000e02`) redirects to an `/error/` URL for a stranger.
  - **Edit and delete**: renames a note through the edit form, and deletes a note via the row delete button and the `app-dialog-confirm` dialog.
  - **Cover, stale, sort**:
    - Uploads a cover and checks it on the edit page, the note page and the public page.
    - Unarchives a note back to a draft.
    - Checks that a save over a newer version is refused, that "reload latest" loads the newer title, and that the next save then succeeds.
    - Checks that the text filter finds a note by its words, and that sorting by the Title header puts Alpha first and survives a reload (`sort=title` in the query string).
    - A further test, cut off in the source I was given, begins by opening the note page for an editor and asserting `note-go-to-edit` exists.

## Relationships
- `tests/support/e2e/images.ts`: supplies `pollForImageSource` and `UPLOAD_PATH`. The cover test uses them to poll the image preview, the note page cover and the public page cover until their `src` matches the upload path.

## Notes
- The cover test waits for the title input to be non-empty before selecting the file, because the form hydrates from the record and would wipe a file picked earlier.
- The cover upload uses the fixture `tests/e2e/fixtures/sample-image.png` with `force: true` on the file input.
- Seeded data is addressed by title (e.g. "Training a puppy to sit", "Welcome to the notes module", "A winter coat checklist", "Notes on a first vet visit") and by fixed id `65e1a0000000000000000e02`.
- Tests use `[data-test=...]` selectors throughout.
