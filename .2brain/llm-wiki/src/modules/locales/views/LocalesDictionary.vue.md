---
source: src/modules/locales/views/LocalesDictionary.vue
source_sha256: dad26e6d2bb43c706c03723e46fa3c9dac161a9fb1df1415e8b68ff14873973f
context_sha256: bf9c57a1912f64cc4fc4ce03fff9e5f7a2f871e5283b7b6a79f98a6f2340f879
generated_at: 2026-12-14T10:50:53.666848+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/locales/views/LocalesDictionary.vue

## Purpose
Route view (component name `LocalesDictionaryPage`) that renders the dictionary board. Every translation key runs down the side, every language across the top, with one editable cell per pair. It owns only filtering, client-side paging and the "add key" flow. The three-source read model and per-cell writes are delegated to composables.

## Key elements
- **Component name block**: a plain `<script>` block exporting `name: 'LocalesDictionaryPage'`, because `<script setup>` cannot declare a name.
- **`app` ref**: whose dictionary is shown. It defaults to `localesStore.ownApp` and is passed into the aggregation and editor composables.
- **`useDictionaryAggregation(app)`**: supplies `loading`, `appKind`, `hasBaseline`, `languages`, `appOptions`, `allKeys`, `missingByTag`, `entryAt`, `baselineAt`, `isMissing`, `cellState`, `loadFailed`, `loadBoard`, `loadLanguage`, `putEntry`, `dropEntry`, `afterWrite`, `addPendingKey` and `resetPendingKeys`.
- **`useDictionaryCellEditor(...)`**: supplies `drafts`, `savedCells`, `cellErrors`, `boardElement`, `cellId`, the cell blur/clear/enter/input handlers, `handleBoardFocusin`, `cellLabel`, `hasUnsaved` and `commitFocused`.
- **`useLeaveGuard(hasUnsaved, () => session.isAuth, commitFocused)`**: on a link or Back, it saves the focused cell and asks only about text that is not being saved. Tab close asks about all unsaved text. A forced sign-out never prompts.
- **Filter state**:
  - `filterText` is the raw input.
  - `appliedFilter` is what the board is drawn from.
  - `incompleteOnly` toggles keys that at least one language is missing.
  - `filteredKeys` matches the needle against the key and against each language's entry value or baseline text.
- **Debounce**:
  - `applyFilterSoon` is a lodash `debounce(applyFilter, 250)`, fired by a watch on `filterText`.
  - `handleSearch` cancels the pending call and applies immediately.
  - `applyFilter` also resets to page 1.
  - The debounce is cancelled in `onBeforeUnmount`.
- **Paging**: `PAGE_SIZE = 25`, `pageCurrent`, `pageTotal` (minimum 1) and `pageRows` (rows are `{ key }` only; cells read through the lookup functions).
- **`tableHeaders`**: a pinned key column fixed at `KEY_COLUMN_WIDTH = '12rem'`, plus one synthetic column per language titled `nativeName (tag)`.
- **Cell styling**:
  - `CELL_STATE_PROPS`, `CELL_STATE_ICONS` and `cellFieldProps(tag, key)` map each cell state to Vuetify props and an icon.
  - A baseline cell is filled with a `FileText` icon.
  - A missing cell has an error base colour with a `CircleAlert` icon.
  - Only entry cells are clearable.
  - `BASELINE_PLACEHOLDER_CLASS` raises the placeholder contrast.
- **Add key and create language**:
  - `newKey` holds the add-key draft, and `languageFormOpen` and `languageDialog` control the dialog.
  - `useBlockingError()` supplies `createLanguageError`, `reportCreateLanguageError` and `clearCreateLanguageError` for the dialog's error slot.
  - A watch clears the error each time the dialog opens.

## Relationships
- **`src/modules/locales/composables/use-dictionary-aggregation.ts`**: provides the entries, API baseline, bundled baseline and pending-key read model. The view reads all row and cell state through it.
- **`src/modules/locales/composables/use-dictionary-cell-editor.ts`**: handles per-cell draft, save and clear. It receives `app`, `entryAt`, `baselineAt`, `afterWrite`, `putEntry` and `dropEntry` from the aggregation.
- **`src/modules/locales/store.ts`**: `useLocalesStore` supplies `ownApp`. The view's own comment says both its actions and its `storeToRefs` slice are read.
- **`src/modules/locales/components/LanguageFormDialog.vue`**: the create-language dialog. The view holds a ref to it to call `applyServerErrors` when a save names a field.
- **`src/infrastructure/utils/logger.ts`**: no use is visible in the provided portion of the file.
- **`src/modules/locales/tests/locales-dictionary-view.spec.ts`**: the view's spec.
- **Shared UI and infrastructure**: `DataTable`, `ListPagination`, `ListEmptyState`, `InlineErrorAlert`, `useSessionStore`, `useLeaveGuard`, `useBlockingError`, `useNotificationsStore` (toasts), `routerLinkI18n` and `vue-i18n`.

## Notes
- The board lists every key, not just edited ones. Rows are the union of the bundled and deployed baselines plus stored entries. Nothing here ever writes a baseline.
- A cell is an entry (a stored override), a baseline (an unoverridden placeholder) or missing.
- A language this build does not bundle has no baseline in this frontend's app, so every key shows as missing until translated.
- Paging is client-side by design, reusing the per-language export read rather than a matrix endpoint that the contract does not have.
- The debounce exists because redrawing the board is expensive: it walks every key across every language and renders a field per cell.
