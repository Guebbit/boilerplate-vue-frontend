---
source: src/modules/locales/tests/use-dictionary-cell-editor.spec.ts
source_sha256: f5f561a8b30d844196a57db00706d837900ce17651d43cf8e3638a4272f9003a
context_sha256: e870f9f6d4aaf4d0435f2a6cecf84814278eafcc45c8836db7650f2354bdefdf
generated_at: 2026-12-24T23:40:28.463099+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/locales/tests/use-dictionary-cell-editor.spec.ts

## Purpose
Vitest spec for the `useDictionaryCellEditor` composable, which handles per-cell writes on the locales dictionary board. The store, dialog, notifications, i18n and blocking-error helper are mocked at the module boundary. The tests assert which of create, edit or remove a cell state selects, and what state the cell is left in afterwards. The blur rules matter most. Three outcomes depend on the draft compared with the stored value, and remove is deliberately unreachable from a blur.

## Key elements
- **Fixtures**
  - `ENGLISH`: a stub `Language` built with `asStub`. It is the column every test writes into.
  - `OWN_APP` (`'demo-fe'`): the app a new entry is created in.
  - `answered` and `greetingEntry`: build `LocaleEntry` objects.
- **Store mocks**
  - `addEntry`, `editEntry` and `removeEntry` are `vi.fn` stubs behind a mocked `useLocalesStore` (the locales module's store, mocked as a sibling `store.ts`).
  - `held<T>()` wraps `Promise.withResolvers` so a test can control when a write settles.
- **Other mocks**
  - `confirm` and `confirmAnswer` stand in for `useDialogStore().confirm()`.
  - `messages` collects toasts from the mocked `useNotificationsStore` (`@guebbit/vue-toolkit`).
  - `vue-i18n` is mocked so `t` echoes the key back.
  - `reportedErrors` collects what the mocked `useBlockingError().report()` receives.
- **`editorWith(stored, baselines)`**: builds the composable with these options:
  - `app` is a ref set to `OWN_APP`.
  - `entryAt` and `baselineAt` read the passed-in records.
  - `afterWrite`, `putEntry` and `dropEntry` are spies. `putEntry` and `dropEntry` mutate `stored`, as the app's aggregation does.
  - It returns `{ editor, afterWrite, putEntry, dropEntry, app, stored }`.
- **`beforeEach`**: sets up a fresh Pinia, clears mocks, restores real timers, and resets `confirmAnswer`, `messages` and `reportedErrors`.
- **`describe('handleCellBlur')`**
  - Does nothing when the cell was never typed into, when the draft equals the stored value, when an empty draft meets an absent entry, or when the draft is `null`.
  - Calls `addEntry` in the chosen app when the cell was empty.
  - Calls `editEntry` by the stored entry's id when the cell held one.
  - Never removes an entry. An emptied cell only forgets its draft.
  - After a successful write, drops the draft, sets `savedCells`, and clears that mark after 1500ms (fake timers).
  - On failure, sets `cellErrors` to `locales-dictionary-page.error-save` with no toast and no `afterWrite`. The error is still passed to `report`.
- **`describe('handleCellInput')`**: records the draft and clears a previous cell error.
- **`describe('handleCellClear')`**: with confirmation, calls `removeEntry`, shows the `success-remove-named` toast and calls `afterWrite`. The visible part of the file ends partway through the next test, which covers cancelling the confirmation.

## Relationships
- Tests `useDictionaryCellEditor` from `src/modules/locales/composables/use-dictionary-cell-editor.ts`. It is called with `app`, `entryAt`, `baselineAt`, `afterWrite`, `putEntry` and `dropEntry`. The spec uses `handleCellBlur`, `handleCellInput`, `handleCellClear`, `cellId`, `drafts`, `savedCells` and `cellErrors`.
- Imports `asStub` from `tests/support/stub.ts` to build the partial `Language` fixture.

## Notes
- Mock call counts are cleared in `beforeEach` with `vi.clearAllMocks()`.
- Failure tests use `mockRejectedValueOnce` on `editEntry`.
- `afterWrite` is a spy because "the column was reloaded" is part of what a successful write promises.
- Blur and clear return `undefined` when there is nothing to do and a promise when a write starts. Tests use `!` and `.then` on the return value.
- Failures show on the cell, not as a toast, but are still reported through the blocking-error helper.
