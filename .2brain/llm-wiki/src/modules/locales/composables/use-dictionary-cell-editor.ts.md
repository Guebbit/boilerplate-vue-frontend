---
source: src/modules/locales/composables/use-dictionary-cell-editor.ts
source_sha256: f650095a348acc2cbfe4c6b8e1db2edbd6696b454df333134c7ff3d6d4395370
context_sha256: 1252875b604c1778136d993147c3026617e065375b2afdcb2940c8965954effa
generated_at: 2026-12-29T06:03:50.109245+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/locales/composables/use-dictionary-cell-editor.ts

## Purpose
A Vue composable that owns per-cell writes on the locales dictionary board. It keeps a local draft per cell so a blur can distinguish "changed" from "clicked through". It also provides the save/clear/enter handlers that call the locales store, and the transient saved-mark and error state each cell shows for its own last write.

## Key elements
- `useDictionaryCellEditor({ app, entryAt, afterWrite, putEntry, dropEntry })`: the exported composable. The board passes in:
  - `app`: a ref for the current app. New entries are created in it, and it is part of every cell id.
  - `entryAt`: the aggregation's entry lookup.
  - `afterWrite`: runs after a write settles, to reload the column, manifest and live app.
  - `putEntry` / `dropEntry`: update the aggregation immediately, before the reload lands.
- `cellId(tag, key)`: builds `app|tag|key`. The `|` separator cannot appear in a BCP 47 tag, so different apps' cells for the same key never share state.
- `drafts`: a ref holding the local draft text per cell id.
- `cells`: a `Map` recording what each draft's id stands for (app, tag, key). It also holds `basis`, the entry as it was when typing began or as a save answered, and `unanswered`, the last text sent without an answer that is not yet confirmed stored.
- `conflicts`: a set of cells showing a colleague's wording that nobody has answered yet. Leaving such a cell saves nothing.
- `savedCells` and `markSaved`: show the saved check mark on a cell for `SAVED_MARK_MS` (1500 ms).
- `cellErrors`, `quotedWords`, `showError`, `forgetError`: the per-cell error message, plus the colleague's quoted word kept separate so its language can be marked.
- `forgetDraft`: drops a cell's draft, its `cells` entry and its conflict flag, so the cell reads the stored value again.
- `boardElement`: a ref to the board element, so a new row's cell can be found and focused without a global query.
- `clearing`: a set of cells whose removal is already asked or running. It stops a second Enter or click from queuing a second confirmation or deleting twice.
- `failCell`: builds the failure handler for a write.
  - If the screen was left, it toasts a named error, but only when the same viewer is still signed in.
  - Otherwise it puts a message on the cell, unless the cell is conflicted.
  - In both cases it reports to Faro through `captureException`.
- `reloadColumn`: calls `afterWrite` and only reports its failure, so a saved cell never shows an error.
- `readStored`: re-reads the stored value after a save that did not come back clean. It uses `fetchEntry` when there is a basis. Otherwise it reloads the column and looks up the entry, and only counts it if it belongs to the app the draft was typed under.
- `sendCell`: sends the draft with `editEntry` (over the basis, with its `etag`) or `addEntry` (for an empty cell).
  - If the error `mayHaveMoved`, it re-reads the stored value and judges it with `judgeStored`.
  - A `stored` verdict returns the entry.
  - An `untouched` verdict, or a missing entry, rethrows the error.
  - An `own` verdict puts the stored entry into the aggregation and retries once with its tag.
  - Anything else is treated as a colleague's change. The conflict is recorded and a message is shown.
- `horizontalScrollerOf`: a module-level helper that finds the nearest ancestor scrolling sideways, using its computed `overflow-x`.
- `inputOf`: finds the `<input>` for a cell event, whether the key landed on the input or on its clear button.

The file is cut off partway through `sendCell` in the content shown. Any later handlers, such as save, clear and enter, and the return value are not described here.

## Relationships
- `./use-cell-saves.ts`: `useCellSaves()` supplies the one-write-per-cell-at-a-time guard, the failed-id tracking and `isGone()`, which tells whether the screen was left.
- `./refused-save.ts`: provides `isUnanswered`, `judgeStored` and `mayHaveMoved`, which `sendCell` uses to decide what a failed or unanswered save means.
- `../store.ts`: `useLocalesStore` provides `editEntry`, `addEntry` and `fetchEntry`.
- `@/infrastructure/observability/store.ts`: `captureException` reports failures to Faro.
- `@/infrastructure/session.ts`: `useSessionStore` supplies the viewer id, so a late failure is told only to the person who typed.
- `@/ui/dialog.ts`: `useDialogStore` is the confirmation dialog host, asked before a destructive write.
- `@guebbit/vue-toolkit`: `useNotificationsStore().addMessage` shows toasts.
- `vue-i18n`: `t` supplies the cell and toast messages.
- `src/modules/locales/views/LocalesDictionary.vue` is the likely consumer, and `tests/use-dictionary-cell-editor.spec.ts` covers this composable. Both are graph neighbors.

## Notes
- Faro reporting goes through `captureException` directly. A comment says `useBlockingError` would toast the late failure a second time.
- `failCell` reads the signed-in viewer id when the save leaves, not when it fails. A sign-out followed by a sign-in therefore does not send the failure to the next person.
- An app switch clears the conflict flags and their error messages, so no cell keeps saying its text is kept.
- A conflict message is shown only when the draft is still non-empty. If the cell was emptied in the meantime, the basis is kept so the next save is refused and the colleague's wording appears then.
