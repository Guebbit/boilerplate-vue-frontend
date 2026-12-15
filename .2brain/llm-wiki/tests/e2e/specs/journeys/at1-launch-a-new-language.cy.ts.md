---
source: tests/e2e/specs/journeys/at1-launch-a-new-language.cy.ts
source_sha256: 75cfa81d9ead376b67aa0355999fe1bd98e03252cbc4096861303700ef49a2b0
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-14T11:47:29.891921+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/e2e/specs/journeys/at1-launch-a-new-language.cy.ts

## Purpose
A Cypress end-to-end journey ("AT1 · Launch a new language") told from the editor's point of view. The editor registers German (`de`) switched off and fills its dictionary three ways: one key by hand, a JSON import in merge mode, and an inline edit. The editor then trims it, exports it, and switches it on. A guest then sees it in the language switcher and reads a German string on the legal notice. Finally, the fallback `en` offers no deletion, and the new language is deleted. The file is tagged `// requires-module: locales`. The shop-side half, a product's German text drafted while the language was off, lives in a separate `at1b-…` spec.

## Key elements
- **Constants**
  - `TAG` (`'de'`): a tag the seed doesn't know and the app ships no file for.
  - `RENAMED`: the native name set after activation.
  - `IMPORTED`: nested keys for `static-pages.legal.title` and `generic.reset`.
  - `BY_HAND`: the key `generic.search`, added in the entry dialog.
  - `EDITED_RESET`: the text the inline edit writes over the imported value.
- **`LocaleRow` / `LocalesAnswer`**: types for the slice of `GET /locales` the test reads.
- **`offeredToGuests()`**: calls the `guestApi` Cypress task on `/locales` with no session. It yields `'absent'`, `'listed-off'` or `'offered'` for `TAG`.
- **`openEntriesOfNewLanguage()`**: visits `/en/locales` and clicks the row's entries button, found by its `href$` attribute selector. It then filters the entries to the Frontend dictionary so the add and import dialogs default to it.
- **`downloadedExport()`**: reads `<downloadsFolder>/de.json`.
- **The single `it`**: one long scenario, divided with `cy.step(...)`. It covers:
  - Creating the language inactive.
  - A duplicate-tag attempt, which is refused in place with "already registered".
  - A guest check that the language is absent.
  - Adding a key by hand.
  - A merge import that keeps the hand-made key.
  - An inline edit that saves on blur and shows a tick.
  - A text filter, then a confirmed delete.
  - An export compared with `deep.equal`.
  - Activation, then a guest switching to `de` and seeing the imported title on `/de/legal`.
  - Rename, deactivation, the draft marker for staff only, and reactivation.
  - A check that `en` has no delete or deactivate button.
  - Deletion of `de`, followed by a guest check that it is absent again.

## Relationships
The file has no graph neighbors and imports nothing. It depends on custom Cypress commands and tasks defined elsewhere in the test setup (for example `guestApi`) and on the `data-test` and `data-language` hooks of the locales UI.

## Notes
- The editor can read inactive languages. That is why the "not offered yet" check is made as a guest through the public API, not from the editor's own switcher.
- The editor role holds every `locales.any.*` key, which is why this is the editor's story rather than the admin's.
- `beforeEach` visits `/en`, restores the seed state, and visits `/en` again.
- Two clicks use `{ force: true }`:
  - The import submit button, because a toast from the just-saved entry floats over it.
  - The `language-active` checkbox, which is unchecked with `force`.
- The test relies on the server's flags for the fallback language: `en` has neither a delete nor a deactivate button.
- One `cy.step` label says the new language is "deleted while still live", and the final delete happens after reactivation. The code comment says a live language deletes directly, and the confirm names that it is live.
