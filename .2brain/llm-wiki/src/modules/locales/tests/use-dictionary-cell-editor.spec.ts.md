---
source: src/modules/locales/tests/use-dictionary-cell-editor.spec.ts
generated_at: 2026-12-14T10:49:47.034294+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/locales/tests/use-dictionary-cell-editor.spec.ts

## Purpose
Vitest spec for the `useDictionaryCellEditor` composable, which handles per-cell writes on the dictionary board. The store, dialog, notifications, i18n and blocking-error helper are faked at the module boundary, so the tests assert which of create / edit / remove a given cell state chooses and what state it leaves behind. The blur rules are the focus: three outcomes decided by comparing the draft with the stored value, with remove deliberately unreachable from a blur.

## Key elements
- **`ENGLISH`, `OWN_APP`**: the fixed `en` column (built with `asStub<Language>`) and the app (`'demo-fe'`) that new entries are created in.
- **`addEntry` / `editEntry` / `removeEntry`**: `vi.fn` stubs for the store's three writes. `addEntry` and `editEntry` resolve with a `LocaleEntry` (`editEntry` always uses the key `greeting`).
- **`confirm` / `confirmAnswer`**: the faked dialog confirmation. The `confirmAnswer` flag is flipped per test to simulate confirm or cancel.
- **`held<T>()`**: wraps `Promise.withResolvers`, for a write that settles only when the test says so.
- **`messages`, `reportedErrors`**: collect toasts and errors passed to the faked `useBlockingError().report()`, so tests can assert on them.
- **`vi.mock(...)` blocks**: replace the locales store module (`useLocalesStore`, imported as `../store.ts`), the dialog module (`useDialogStore`, imported as `@/ui/dialog.ts`), `@guebbit/vue-toolkit` (`useNotificationsStore`), `vue-i18n` (`t` echoes the key) and the blocking-error helper (`useBlockingError`, imported as `@/infrastructure/utils/use-blocking-error.ts`).
- **`greetingEntry(value?)`**: builds the stored `greeting` entry (id `entry-greeting`, app `demo-fe`, default value `'Hello'`).
- **`editorWith(stored, baselines)`**: builds the composable around an in-memory entry map. `putEntry` and `dropEntry` mutate that map, so `entryAt` answers as in the app. `afterWrite` is a spy, so "the column was reloaded" can be asserted.
- **`beforeEach`**: installs a fresh Pinia, clears mocks, restores real timers, and resets `confirmAnswer`, `messages` and `reportedErrors`.
- **`describe('handleCellBlur')`** covers:
  - No write and an `undefined` return when the cell was never typed into, when the draft equals the stored value, when an empty draft meets an absent entry, and when the draft is `null`.
  - Create in the chosen app when the cell was empty, and edit by the stored entry's id when it held one.
  - An emptied cell never removes the entry; it only drops its draft.
  - On success the draft is dropped, a "saved" mark shows, and the mark is cleared after 1500 ms (fake timers).
  - On failure the error is stored on the cell as `locales-dictionary-page.error-save`, with no toast and no `afterWrite` reload. The error is still passed to the blocking-error `report()` ("Faro").
- **`describe('handleCellInput')`**: records the draft, and clears a previous cell error.
- **`describe('handleCellClear')`**: with confirmation, calls `removeEntry`, raises the `success-remove-named` toast and reloads the column. The visible part of the file ends partway through a cancel test, which concerns restoring the stored value and the focus.

## Relationships
- **`src/modules/locales/composables/use-dictionary-cell-editor.ts`**: the unit under test. The spec calls `useDictionaryCellEditor` with `app`, `entryAt`, `baselineAt`, `afterWrite`, `putEntry` and `dropEntry`. It exercises `handleCellInput`, `handleCellBlur`, `handleCellClear`, `cellId`, `drafts`, `savedCells` and `cellErrors`.
- **`tests/support/stub.ts`**: supplies `asStub`, used to build the partial `Language` fixture.

## Notes
- The mocks in `vi.mock` factories delegate to the module-level `vi.fn`s. The spy and state variables (`confirmAnswer`, `messages`, `reportedErrors`) are reset in `beforeEach`.
- `afterWrite` is deliberately a spy: a mutation that drops the post-write reload would otherwise go unnoticed.
- The i18n mock echoes keys, so assertions name the chosen message without depending on the translation text.
