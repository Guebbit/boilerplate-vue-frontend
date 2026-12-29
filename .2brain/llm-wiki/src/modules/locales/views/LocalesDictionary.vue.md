---
source: src/modules/locales/views/LocalesDictionary.vue
source_sha256: fb4619a35d9e5a684bb013a29f0bda423891099a0ad07b6349e3064e899c6aa1
context_sha256: 0a3134520d8b404ae80dd45c5aed52e719f4c5035bf52ee26c892a6ec733040a
generated_at: 2026-12-29T06:05:05.498750+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/locales/views/LocalesDictionary.vue

## Purpose
Route view for the locales "dictionary board". It is a grid with one row per translation key and one column per language, and each cell is an editable field. The page owns filtering, client-side paging and the "add key" flow. The read model and per-cell writes live in two composables. The component is named `LocalesDictionaryPage` through a separate `<script>` block, because `<script setup>` cannot declare a name.

## Key elements
- **`useDictionaryAggregation(app)`** supplies the board data: `allKeys`, `languages`, `appOptions`, `entryAt`, `baselineAt`, `isMissing`, `cellState`, `missingByTag`, `loading` and `loadFailed`. It also supplies the loaders (`loadBoard`, `loadLanguage`), the writers (`putEntry`, `dropEntry`, `afterWrite`) and the pending-key helpers (`addPendingKey`, `resetPendingKeys`).
- **`useDictionaryCellEditor({ app, entryAt, afterWrite, putEntry, dropEntry })`** supplies per-cell editing. It exposes `drafts`, `savedCells`, `cellErrors`, `cellId`, the blur, clear, enter and input handlers, `handleBoardFocusin`, `hasUnsaved` and `commitFocused`.
- **`app`** is a ref that starts as `localesStore.ownApp`. It selects whose dictionary is shown.
- **Cell states** are `entry` (a stored override), `baseline` (bundled or deployed text, shown as a placeholder) and `missing`. `CELL_STATE_PROPS`, `CELL_STATE_ICONS` and `CELL_NAME_KEYS` map each state to field props, an icon and an accessible-name key. The icons are `FileText` and `CircleAlert`, so state is not shown by colour alone. `cellFieldProps` makes only entry cells clearable.
- **Filtering:**
  - `filterText` is the raw input.
  - `appliedFilter` is the value the board is drawn from.
  - `applyFilter` copies one to the other and resets to page 1.
  - `applyFilterSoon` is a lodash `debounce` of `applyFilter`, with `FILTER_DEBOUNCE_MS = 250`.
  - `incompleteOnly` limits rows to keys at least one language is missing.
  - `filteredKeys` matches the key or any language's value, using the entry value first and the baseline as a fallback.
- **Paging:** `PAGE_SIZE = 25`, `pageCurrent`, `pageTotal` (at least 1) and `pageRows`. Each row object is `{ key }` only.
- **`tableHeaders`** is a pinned key column (`KEY_COLUMN_WIDTH = '12rem'`) plus one `synthetic` column per language, titled `nativeName (tag)`.
- **Add key and language dialog:** `newKey` holds the add-key draft. `languageFormOpen` and `languageDialog` drive `LanguageFormDialog`. `useBlockingError` provides the `createLanguageError`, `reportCreateLanguageError` and `clearCreateLanguageError` helpers, and a watcher clears any stale error when the dialog opens.
- **`useLeaveGuard(hasUnsaved, () => session.isAuth, commitFocused)`** guards navigation. A link or Back saves the focused cell before leaving, and a forced sign-out never prompts.

## Relationships
- `src/modules/locales/store.ts` (`useLocalesStore`) supplies `ownApp` as the initial `app` and the store actions and state the page uses.
- `src/modules/locales/composables/use-dictionary-aggregation.ts` and `src/modules/locales/composables/use-dictionary-cell-editor.ts` hold the read model and the cell writes. This file wires them together and only adds filtering, paging and the add-key flow.
- `src/modules/locales/components/LanguageFormDialog.vue` is the create-language dialog. The view calls its `applyServerErrors` and shows save failures through the dialog's `error` slot.
- `src/infrastructure/utils/logger.ts` is a graph neighbour, but the visible part of the file doesn't show how it is used.
- `src/modules/locales/tests/locales-dictionary-view.spec.ts` and `src/modules/locales/tests/dialog-save-lock.spec.ts` test this view and its dialog save behaviour.
- Shared UI and infrastructure imports: `DataTable`, `ListPagination`, `ListEmptyState`, `InlineErrorAlert`, `useNotificationsStore` (toasts), `useSessionStore`, `useLeaveGuard`, `useBlockingError` and `routerLinkI18n`.

## Notes
- The rows are the union of the bundled baseline, the deployed baseline (backend app) and stored entries. For other apps, only stored entries are visible. A language this build doesn't bundle has no baseline, so every key shows as missing until translated.
- Nothing on this page writes a baseline. Writes only create, edit or remove entries.
- Paging and filtering run client-side. The page reuses the per-language export read rather than a matrix endpoint.
- The filter is debounced and the Search button applies it immediately, because redrawing the board is expensive.
- The baseline placeholder uses a CSS override of `--v-disabled-opacity`, so the baseline text meets contrast requirements.
- `cellNameId` URI-encodes the cell id, because `aria-labelledby` splits on spaces.
