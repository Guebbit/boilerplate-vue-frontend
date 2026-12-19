---
source: tests/e2e/specs/journeys/at2-fix-a-typo-in-the-dictionary.cy.ts
generated_at: 2026-12-19T06:29:17.971067+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/e2e/specs/journeys/at2-fix-a-typo-in-the-dictionary.cy.ts

## Purpose
Cypress end-to-end journey "AT2 · Fix a typo in the dictionary". An editor uses the dictionary board of the `locales` module, where each language is a column. The spec checks that cell edits save and show up on the frontend, that clearing a cell falls back to another language, that completing a key removes it from the "incomplete only" view, and that a replace-import behaves correctly. It also checks that leaving the board with Back never loses typed text. The file is marked `// requires-module: locales`.

## Key elements
- `HERO_KEY` (`static-pages.legal.title`), `HERO_ENGLISH` ("Legal notice") and `HERO_SPANISH` ("Aviso legal"): the key and strings used for the typo fix and the clear.
- `NEW_KEY` (`e2e.at2.typo`): a key that exists nowhere yet. The test completes it in every language.
- `COLUMNS`: the native names of the five language columns (English, Español, Français, Italiano, 日本語).
- `cellOf(key, nativeName)`: finds a board cell's input by `data-key` and by an `aria-label` containing the language's native name.
- `filterBoardTo(key)`: types the key into the text filter, so its row is the only one shown.
- Test 1, "edits a cell, clears it back to English, completes a key and replaces a dictionary":
  - Fixes the Spanish legal title with Enter and checks `/es/legal`.
  - Clears the cell, confirms in the dialog, and expects `/es/legal` to fall back to English.
  - Creates a new key, fills all five languages, and toggles the incomplete-only filter.
  - Runs a "replace" import of an in-memory JSON file (named `es.json` in the upload, not a repository file) on the Frontend app, which leaves one entry.
  - Checks that the API app's two entries are untouched.
  - Checks that invalid pasted JSON is refused, with the submit button disabled.
  - Checks that a duplicate key is rejected with "That key is already on the board."
  - Checks that the API app's board shows no "no-baseline" notice.
  - Checks that a filter matching nothing shows an empty state ("No key matches").
- Test 2, "saves a typed cell on Back without asking, and asks only about text that failed to save":
  - Back after typing saves the cell silently, and the test expects a POST to `**/locales/es/apps/*/entries` to return 201.
  - A forced 500 on the PUT keeps the text, shows "This cell could not be saved", and makes Back open a dialog.
  - Cancelling the dialog keeps the text in the field.
  - Once the PUT works again, Enter saves it (200) and Back leaves silently.

## Relationships
No graph neighbors. The spec is self-contained in the dependency graph. It calls Cypress commands (`cy.step`, `cy.restore`, `cy.loginAs`, `cy.pickOption`) and relies on `data-test` hooks in the dictionary and locales UI, but it imports nothing.

## Notes
- `beforeEach` visits `/en`, calls `cy.restore()`, then visits `/en` again to reset state.
- The header comment says a cleared cell falls back to the language's own shipped file when it has one (Italian does). It falls back to English only when it has none (Spanish ships no file).
- The Vuetify clear icon appears only on hover, so the test clicks it with `{ force: true }`.
- The replace import removes entries the file omits, but only for the selected app. The API app's dictionary is a separate app and is left alone.
- The test types `{{}not json` because `{{}` is Cypress's escape for a literal `{`.
