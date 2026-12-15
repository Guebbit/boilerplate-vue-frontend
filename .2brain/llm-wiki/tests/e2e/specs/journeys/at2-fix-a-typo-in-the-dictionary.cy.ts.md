---
source: tests/e2e/specs/journeys/at2-fix-a-typo-in-the-dictionary.cy.ts
generated_at: 2026-12-14T11:48:17.475939+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/e2e/specs/journeys/at2-fix-a-typo-in-the-dictionary.cy.ts

## Purpose
Cypress end-to-end journey "AT2 · Fix a typo in the dictionary". It covers an editor working the multi-language dictionary board in the `locales` module: editing, clearing and completing cells, replacing a language's dictionary by file import, and leaving the board with Back without losing typed text. The file starts with `// requires-module: locales`, so it only applies when that module is present.

## Key elements
- **Constants**
  - `HERO_KEY` is `static-pages.legal.title`, the legal notice title that core ships.
  - `HERO_ENGLISH` is the English fallback text, "Legal notice".
  - `HERO_SPANISH` is the corrected Spanish text, "Aviso legal".
  - `NEW_KEY` is `e2e.at2.typo`, a key that exists nowhere yet.
  - `COLUMNS` lists the five native language names: English, Español, Français, Italiano, 日本語.
- **`cellOf(key, nativeName)`** finds the board's `dictionary-cell` input for a key and language. It matches the language's native name in the input's `aria-label`.
- **`filterBoardTo(key)`** clears the text filter, types the key and presses Enter, then waits for that key's cell to exist.
- **Test 1: edit, clear, complete, replace**
  - It logs in as `editor` and checks that Spanish starts as `data-state=missing`.
  - It types the Spanish fix with Enter, sees the saved tick, and checks that `/es/legal` shows the new h1.
  - It clears the cell (the clear icon needs `force`, because it only shows on hover) and confirms the dialog. `/es/legal` then falls back to English.
  - It adds `NEW_KEY` and fills all five columns. The "incomplete only" filter then hides the key, and unchecking the filter shows it again.
  - It opens the Spanish entries page, filters to the Frontend app, and imports an in-memory JSON file named `es.json` in replace mode. That leaves 1 entry in Frontend, while the API app keeps its 2.
  - It checks that pasted non-JSON shows an error and disables submit, that a duplicate key shows "That key is already on the board.", that the API board has no `dictionary-no-baseline` notice, and that an unmatched filter shows "No key matches".
- **Test 2: Back behaviour**
  - It reaches the board through the `dictionary-link` on the languages list, so Back stays in the app.
  - Typed text that is not yet saved gets saved on `cy.go('back')`. There is no dialog, and the POST returns 201.
  - With the PUT stubbed to return 500, the cell shows "This cell could not be saved", and Back opens the dialog.
  - Cancel ("Stay") keeps the text in the field.
  - Once the PUT is passed through again, Enter saves it (200) and Back leaves silently.

## Relationships
The file has no dependency-graph neighbors. It drives the app through `data-test` attributes and the `/en/locales`, `/en/locales/dictionary` and `/es/legal` routes.

## Notes
- `beforeEach` visits `/en`, calls `cy.restore()`, then visits `/en` again, so each test starts from restored state.
- Spanish ships no file, so a cleared cell falls back to English. Italian has its own shipped file, so a cleared Italian cell falls back to that.
- The replace import removes only the chosen app's entries. The API app's dictionary belongs to another app and stays untouched.
- Several checkboxes and file inputs are driven with `{ force: true }`.
- The save-tick check asserts that the tick exists and then that it is gone, so each cell save finishes before the next one starts.
