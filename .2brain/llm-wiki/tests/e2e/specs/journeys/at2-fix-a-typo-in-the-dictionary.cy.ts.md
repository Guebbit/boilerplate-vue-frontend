---
source: tests/e2e/specs/journeys/at2-fix-a-typo-in-the-dictionary.cy.ts
source_sha256: 8dc88d4a35f7db2d8a1ef3d76e5e35a65dcfe60b6b9186adf3fe97674d535b4e
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-24T23:46:09.688366+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/e2e/specs/journeys/at2-fix-a-typo-in-the-dictionary.cy.ts

## Purpose
Cypress end-to-end journey "AT2 · Fix a typo in the dictionary". It exercises the locales module's dictionary board (one column per language) as an editor. It covers editing, clearing, completing and bulk-replacing translations, and how Back behaves when a cell is mid-edit. The file is tagged `// requires-module: locales`.

## Key elements
- **Constants**
  - `HERO_KEY` is `static-pages.legal.title`, the legal notice title shipped by core.
  - `HERO_ENGLISH` is "Legal notice". `HERO_SPANISH` is "Aviso legal".
  - `NEW_KEY` is `e2e.at2.typo`, a key that exists nowhere yet.
  - `COLUMNS` holds the five native language names: English, Español, Français, Italiano, 日本語.
- **`cellOf(key, nativeName)`** finds the board input for a key and language. It matches `input[aria-label*=nativeName]` inside `[data-test=dictionary-cell][data-key=…]`.
- **`filterBoardTo(key)`** clears the text filter, types the key and presses Enter. It then waits for that key's cell to exist.
- **Test 1: edit, clear, complete, replace**
  - It types the Spanish fix and checks the tick and `data-state=entry`. It then checks that `/es/legal` shows "Aviso legal".
  - It clears the cell through the confirm dialog and checks that `/es/legal` falls back to English.
  - It adds a new key, fills all five languages, and checks that the "incomplete only" filter hides it.
  - It does a replace-mode JSON import of an in-memory file named `es.json` for the Frontend app. Only one entry remains, and the API app keeps its 2 entries.
  - It checks that invalid pasted JSON shows `import-error` and disables submit.
  - It checks that adding a duplicate key shows "That key is already on the board."
  - It checks that the API board has no `dictionary-no-baseline` notice, and that a filter matching nothing shows "No key matches".
- **Test 2: Back behaviour**
  - Typing then `cy.go('back')` saves the cell with no dialog. The test asserts a 201 `POST` and that the value persists.
  - A stubbed 500 on `PUT` keeps the text and shows "This cell could not be saved". Back then opens a dialog.
  - "Stay" (`app-dialog-cancel`) keeps the text.
  - After the stub is replaced with `request.continue()`, Enter saves with a 200 and Back leaves silently.

## Relationships
The file has no graph neighbors and imports nothing. It drives the app only through the UI, using the routes `/en/locales`, `/en/locales/dictionary`, `/es/legal` and `/en/locales/es`, plus the `locales/es/apps/*/entries` API.

## Notes
- `beforeEach` visits `/en`, calls `cy.restore()`, then visits `/en` again to reset state.
- The clear icon only shows on hover, so the test clicks it with `{ force: true }`. Checkboxes and file inputs are also forced.
- The doc comment says a cleared cell falls back to the language's own shipped file where there is one (Italian), and to English otherwise. Spanish ships no file, which is why it falls back to English.
- Test 2 reaches the board through the languages list (`dictionary-link`) so that Back stays inside the app.
- The `{{}` in the typed text is Cypress's escape for a literal `{`.
