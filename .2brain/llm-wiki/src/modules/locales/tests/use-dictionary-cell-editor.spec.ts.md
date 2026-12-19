---
source: src/modules/locales/tests/use-dictionary-cell-editor.spec.ts
generated_at: 2026-12-19T06:20:05.067229+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/locales/tests/use-dictionary-cell-editor.spec.ts

## Purpose
Vitest spec for the `useDictionaryCellEditor` composable, which handles per-cell writes on the dictionary board. The store, dialog, notifications, i18n and blocking-error helper are all mocked at the module boundary. The tests assert which of create, edit or remove a given cell state chooses, and what state it leaves behind. The blur rules get the most coverage.

## Key elements
- **Fixtures**
  - `ENGLISH` is the `en` language column, built with `asStub<Language>`.
  - `OWN_APP` is `'demo-fe'`, the app a new entry is created in.
  - `answered()` and `greetingEntry()` build `LocaleEntry` objects.
- **Store mocks**
  - `addEntry`, `editEntry` and `removeEntry` are `vi.fn` stubs behind a mocked `useLocalesStore` (the locales module's `store.ts`, mocked as `../store.ts`). They resolve with entries built from their arguments.
  - `held<T>()` wraps `Promise.withResolvers` so a test can control when a write settles.
- **Other mocks**
  - The dialog store module (mocked as `@/ui/dialog.ts`): `confirm` resolves with the `confirmAnswer` flag, and the tests count its calls.
  - `@guebbit/vue-toolkit`: `addMessage` pushes into a `messages` array.
  - `vue-i18n`: `t` returns the key, so assertions can name the message without depending on translations.
  - `useBlockingError`: `report` pushes into `reportedErrors`.
- **`editorWith(stored, baselines)`** builds the composable over an in-memory entry map. `putEntry` and `dropEntry` mutate that map, so `entryAt` answers as it does in the app. It returns `{ editor, afterWrite, putEntry, dropEntry, app, stored }`. `afterWrite` is a spy, so the tests can check that the column was reloaded.
- **`beforeEach`** sets up a fresh Pinia, clears mocks, restores real timers, and resets `confirmAnswer`, `messages` and `reportedErrors`.
- **`describe('handleCellBlur')`**
  - It does nothing when the cell was never typed into.
  - It does nothing when the draft equals the stored value, when an empty draft meets an absent entry, or when the draft is `null`.
  - It creates an entry in the chosen app when the cell was empty.
  - It edits by the stored entry's id when the cell held one.
  - It never removes an entry. An emptied cell only drops its draft.
  - After a successful write it drops the draft and sets a transient saved mark, which clears after 1500 ms under fake timers.
  - On failure it sets `cellErrors` to `locales-dictionary-page.error-save`, raises no toast and skips `afterWrite`. The error is still reported through `useBlockingError().report`.
- **`describe('handleCellInput')`**
  - It records the draft.
  - It clears a previous cell error.
- **`describe('handleCellClear')`**
  - Once confirmed, it calls `removeEntry`, toasts `locales-dictionary-page.success-remove-named` and calls `afterWrite`.
  - The visible portion ends partway through a cancel-path test about restoring the stored value and focus.

## Relationships
- Tests `useDictionaryCellEditor` from `src/modules/locales/composables/use-dictionary-cell-editor.ts`. Its options are `app`, `entryAt`, `baselineAt`, `afterWrite`, `putEntry` and `dropEntry`. Its API includes `handleCellInput`, `handleCellBlur`, `handleCellClear`, `drafts`, `savedCells`, `cellErrors` and `cellId`.
- Imports `asStub` from `tests/support/stub.ts` to build a partial `Language` fixture.
- Also imports `useSessionStore` and the `SessionViewer` type from the session module and sets up Pinia. The visible portion does not use them directly.

## Notes
- `handleCellBlur` returns `undefined` when no write happens and a promise when one does. The tests use `!.then(...)` for the write cases and `toBeUndefined()` for the no-op cases.
- The mock `editEntry` always answers with the key `greeting`, so every test is written around that key.
- The mocked `useBlockingError` replaces Faro reporting, so the tests can assert that failures are still reported without becoming toasts.
