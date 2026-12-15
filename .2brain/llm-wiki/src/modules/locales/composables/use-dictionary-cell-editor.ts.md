---
source: src/modules/locales/composables/use-dictionary-cell-editor.ts
source_sha256: 2f025a83f05f0bd3ed8498ef1da422a337b142340bd5a27fe2e4a3f10d3d6ed7
context_sha256: 7480f7a5f5eb2362bf9f59ba2a82857d919d690eb1a0842688d36ca44d341d7e
generated_at: 2026-12-14T10:43:28.081881+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/locales/composables/use-dictionary-cell-editor.ts

## Purpose
Composable that owns per-cell writes on the locales dictionary board. It keeps a local draft per cell (so a blur can tell "changed" from "clicked through"), provides the save/clear/enter handlers that call the locales store, and tracks the transient saved-mark and inline error state each cell shows for its own last write.

## Key elements
- `useDictionaryCellEditor({ app, entryAt, baselineAt, afterWrite, putEntry, dropEntry })`: the exported composable. The board lends it:
  - `app`: a ref of the app whose dictionary a new entry is created in.
  - `entryAt` / `baselineAt`: lookups into the aggregation's current entries and baselines.
  - `afterWrite`: runs once a write settles (reload the column, manifest, live app).
  - `putEntry` / `dropEntry`: update the aggregation immediately, before the reload lands.
- `cellId(tag, key)`: builds `app|tag|key`. The separator cannot appear in a BCP 47 tag, so two apps' cells for the same key never share state.
- State:
  - `drafts`: a ref of drafts keyed by cell id.
  - `cells`: a plain map from cell id to `{ app, tag, key }`, since ids are never parsed.
  - `savedCells`: the cells showing the saved mark.
  - `cellErrors`: the inline error message per cell.
  - `boardElement`: a ref to the board's element, used to find and focus a new row's cell.
  - `clearing`: a set of cells whose removal is already asked or running.
- `writeCell`: reads the draft and the stored entry fresh. It writes nothing if there is no draft, the draft is empty, or it equals the stored value. Otherwise it calls `localesStore.editEntry` (entry exists) or `addEntry` (new). On success it calls `putEntry`, drops the draft only if it is still the one written, marks the cell saved, then reloads the column.
- `handleCellBlur(language, key)`: saves on blur only if the draft differs from the stored value (or a save is still running). An emptied draft is simply forgotten. It never triggers a removal. It delegates to `saves.save` with `write`, `again` and `onFailure`.
- `handleCellClear(language, key, event)`: removes an entry on an explicit action (Enter on an emptied cell, or the clear button), after a confirmation through the dialog store. A cancel restores the stored value and the focus. The handler is guarded against repeats by `clearing`. Its body is cut off in the source shown here.
- `failCell`: returns an error handler. If the screen was left (`saves.isGone()`), it toasts a named error, but only if the same viewer is still signed in. Otherwise it sets the inline cell error. Either way it reports to Faro.
- `reloadColumn`: calls `afterWrite` and only reports its own failure, so a saved cell never shows an error.
- Helpers: `forgetDraft`, `forgetError`, `markSaved` (the mark clears after `SAVED_MARK_MS` = 1500 ms), `inputOf` (finds the cell's `<input>` from an event) and `horizontalScrollerOf` (finds the nearest ancestor with `overflow-x` of `auto` or `scroll`).

## Relationships
- `src/modules/locales/composables/use-cell-saves.ts`: supplies `saves`, which runs one write per cell at a time and exposes `running`, `save` and `isGone`.
- `src/modules/locales/store.ts`: `useLocalesStore` provides `editEntry` and `addEntry`.
- `src/infrastructure/utils/logger.ts` is a graph neighbor, but the visible code does not import it. Error reporting goes through `useBlockingError().report`.
- `src/modules/locales/views/LocalesDictionary.vue` is the board that owns the aggregation and passes in the callbacks. This is inferred from the context parameters and the neighbor list.
- `src/modules/locales/tests/use-dictionary-cell-editor.spec.ts` covers this composable. `tests/cross-cutting/module-map.spec.ts`, `src/modules/locales/tests/use-dictionary-aggregation.spec.ts`, `src/modules/locales/tests/languages-list-actions.spec.ts` and `src/modules/locales/index.ts` are related through the graph.
- The file also imports the session store, the dialog store, `useBlockingError`, `vue-i18n` and `@guebbit/vue-toolkit` notifications. These supply the viewer id, confirmation dialogs, Faro reporting, translated messages and toasts.

## Notes
- The draft is cleared only after the entry reaches the aggregation, so the cell never briefly shows the old text. A draft typed during the save is kept.
- Blur never opens the removal confirmation, because a dialog that nobody asked for steals focus.
- `useBlockingError` is used only for `report`. Cell errors use this file's own per-cell `cellErrors`.
- Removing an entry uncovers the baseline text again. It never deletes the bundled text.
