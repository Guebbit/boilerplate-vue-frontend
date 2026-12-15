---
source: src/modules/locales/tests/e2e/entity-translations-core.cy.ts
source_sha256: aa9e2d9534c11d88a7def239f470437c58485e7df389927d12df6a66f8e2a0c7
context_sha256: 69d719a4084c9d96dae574ec0da73f3d5e619960f4af08226b5b62f4594273fc
generated_at: 2026-12-14T10:45:58.389924+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/locales/tests/e2e/entity-translations-core.cy.ts

## Purpose
Cypress end-to-end test suite for the generic entity-translation admin screen, exercised on a `note` (the one translatable subject available in every tier). It checks that an editor's translation change appears on the note's own page, that a stale translation is flagged, and that swiping inside a field on a touch screen does not switch the language tab.

## Key elements
- `describe('Entity translations on a note — the generic admin door')`: top-level suite. Its `beforeEach` visits `/en`, runs `cy.restore()`, then `cy.loginAs('admin')`.
- **"an edited translation reaches the note page"**: creates a note and seeds an `it` translation. It opens the note page, clicks `note-translations`, switches to the `it` tab, replaces the title, and saves. It expects a "Translations saved" message. Then it visits `/it/notes/:id` and expects the new title to show and the old one to be gone.
- **"marks a translation outdated once the note's own title changes"**: seeds an `it` translation, PATCHes the note title as admin via `cy.apiAs`, opens `/en/locales/translations/note/:id`, and expects `[data-test=entity-translation-outdated]` in the `it` panel.
- **Nested `describe('on a touch screen')`**:
  - **"keeps the language when a swipe starts inside a field"**: seeds `es` and `it` translations and calls `applyViewport('phone')`. It opens the translations screen and checks that the `es` tab is selected. It records the title textarea's value, performs `realSwipe('toLeft', { length: 120 })` on it, then asserts the `es` tab is still selected and the value is unchanged.

## Relationships
- Imports `applyViewport` from `tests/support/e2e/apply-viewport.ts` and uses it only in the touch-screen test, to switch to the `phone` viewport.

## Notes
- The touch-screen block must stay last. In live Chromium, touch emulation leaks into later tests and the desktop pointer is lost.
- Field selectors are scoped to the panel (`#translation-panel-it ...`) rather than using `:visible`. Every open locale's fields stay in the DOM, so `:visible` races the tab transition.
- The default locale has no tab on this screen, because it is the note's own text. Rows are sorted by locale, so Spanish (`es`) opens first.
- Titles include `Date.now()` so test data stays unique.
- The suite relies on custom Cypress commands not defined in this file (`cy.restore`, `cy.loginAs`, `cy.createNote`, `cy.seedNoteTranslations`, `cy.apiAs`) and on the `realSwipe` command.
