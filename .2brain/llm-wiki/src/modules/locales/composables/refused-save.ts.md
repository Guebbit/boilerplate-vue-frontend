---
source: src/modules/locales/composables/refused-save.ts
source_sha256: d9e6dec82bbbf9cec447f140ee62a41ad774156daac342f6d89228bfe91236bb
context_sha256: 8181325ce57efbf95226ad744ed6772ebcd32c3cedab68fa8bc8792f49bfc684
generated_at: 2026-12-29T06:03:36.131395+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/locales/composables/refused-save.ts

## Purpose
Classifies what a dictionary save that did not come back cleanly may have left behind. After a failed write, the stored word is read a second time, and these helpers decide whether that re-read is needed and what it says. The dictionary board and the entries page share them.

## Key elements
- `isUnanswered(error)`: true when nobody said what the write did. That means no answer at all (`!isAnswered`), or a 502/504 (`absentIs(error, 502, 504)`), which the file attributes to a proxy.
- `mayHaveMoved(error)`: true when the stored word may no longer be the one the save was typed over, so it should be read again. It is true for a precondition failure (412), for the `LOCALE_ENTRY_KEY_EXISTS` error code (a create whose key is taken), or when the error is unanswered.
- `judgeStored(stored, sent, basis, unanswered)`: compares the re-read word with the save and returns one of four verdicts:
  - `stored`: the word's value equals the text just sent.
  - `untouched`: there is no word, or its `etag` equals the `basis` etag.
  - `own`: the word holds the earlier unanswered text from this person.
  - `changed`: anything else, meaning somebody else wrote it.

## Relationships
- `use-dictionary-cell-editor.ts` (the dictionary board) and `LocaleEntries.vue` (the entries page) are the two consumers named in the module doc ("shared by the dictionary board and the entries page"). The file doesn't show how each one calls these helpers.
- It depends on `@/infrastructure/utils/errors.ts` for the error predicates (`absentIs`, `hasErrorCode`, `isAnswered`, `isPreconditionFailed`). It also uses `ERROR_CODES` from `@api/error-codes` and the `LocaleEntry` type from `@types`.

## Notes
- The checks in `judgeStored` run in order: a value match wins over the etag check, and the etag check wins over the `own` / `changed` split.
- `basis` is `undefined` for an empty cell. `stored.etag === basis?.etag` can then only match if the stored entry's `etag` is also `undefined`.
- The module doc points to `docs/modules/locales.md#the-story` for background.
