---
source: src/modules/notes/tests/e2e/note.cy.ts
source_sha256: 1b0082decd5c3aba4f5b71d211f21fdd121b5be48c080dd43e6b2d0cc9393691
context_sha256: c194cc8f57bff4c4b7369a72fe522c18e4656d3a5868d3088131f949276d0081
generated_at: 2026-12-14T08:22:02.283907+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/notes/tests/e2e/note.cy.ts

## Purpose
Cypress end-to-end spec that drives the real app through the note module's full loop: the admin key writes a note, publishes it, and a stranger (no session) reads it. It relies on the backend's demo scenario, which seeds four notes for the admin identity (published, draft, archived, welcome), so the list starts non-empty.

## Key elements
- `unique()`: builds a per-run unique string (`Date.now()` plus a random number) so specs racing the same backend don't collide.
- `aNote(title)`: creates a note via the `cy.createNote` API command and yields its id.
- `COVER`: selector `img[alt^="Cover image of"]` for the cover as shown on the note's own pages.
- `describe('Note')`: `beforeEach` visits `/en` and calls `cy.restore()`. Nested groups:
  - **The list**: checks seeded notes appear, and that the status filter (`Archived`) narrows the list.
  - **Write, publish, read** (tagged `@smoke`): creates a draft through the form, publishes it, opens the public page, logs out and reads it as a stranger, then logs back in and archives it (publication shows `Withdrawn`). A second test checks the seeded draft (`65e1a0000000000000000e02`) redirects to an `/error/` URL for a stranger.
  - **Edit and delete**: renames the seeded draft via the edit form (`Note updated`), and deletes a seeded note through the row delete button and confirm dialog (`Note deleted`).
  - **Cover, stale, sort**:
    - Uploads a cover and checks it on the edit, note and public pages.
    - Unarchives an archived note back to a draft.
    - Verifies a stale save is refused and then succeeds after "reload latest".
    - Checks text filter and the Title-header sort, which persists as `sort=title` across a reload.
    - Checks the note page links to its edit form.

## Relationships
- Imports `pollForImageSource` and `UPLOAD_PATH` from `tests/support/e2e/images.ts`. Both are used to poll an `<img>` until its source matches the upload path, for the edit preview (`img[alt="Image preview"]`), the note page cover and the public page cover.
- Also uses custom Cypress commands (`createNote`, `loginAs`, `logout`, `restore`, `apiAs`, `pickOption`, `step`) that are not defined in this file.

## Notes
- The publish test intercepts `POST **/notes/*/publish` with a 500 ms response delay, clicks publish twice (the second with `force: true`), and asserts only one request was made and no status error appeared. This guards against double-submit producing a 409.
- The cover test waits for the title input to be non-empty before selecting the file, because the form hydrates from the record and would wipe an earlier selection. The file comes from `tests/e2e/fixtures/sample-image.png`.
- Several tests depend on seeded data by title or fixed id (e.g. "Training a puppy to sit", "A winter coat checklist", "Notes on a first vet visit"), so they require the backend demo scenario and `cy.restore()` to reset state.
- The "finds a note by its words" test creates its notes without waiting on the returned chains. Cypress queues the commands in order.
