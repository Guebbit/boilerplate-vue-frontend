---
source: src/modules/locales/views/LocaleEntries.vue
source_sha256: 1e6a5e1e1635a2d5f910da1c0a0709a6f045e6791ee9d8b29419700aa67227b7
context_sha256: 71ca6067449a3cb5e7c3fe7d000b0de8336e3fca71afede13f84c6c9652d98cc
generated_at: 2026-12-19T06:20:25.810812+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/locales/views/LocaleEntries.vue

## Purpose
Route view for `/locales/:tag`. It shows one language's translation entries as a paginated, searchable table with inline value editing. It also adds and imports entries through dialogs. After each successful write it refreshes the running app's own dictionary for that language (`refreshRunningLocale`), so an admin sees their edit take effect without a reload.

## Key elements
- **Named component block**: a plain `<script>` sets `name: 'LocaleEntriesPage'` for devtools and `<KeepAlive>`. `<script setup>` can't declare a name.
- **`tag`**: a computed from `route.params.tag`. It is copied into `filters.value.tag` so the search cache keys on it. A watcher on `tag` resets the page to 1 and clears drafts and the `rows` map, then re-runs the search.
- **`historyTo`**: from `useHistoryLink(tag)`. It links to the audit log filtered on this language. The file's comment says it is hidden without `read:AuditLog` or on builds with no audit log.
- **`capability`**: this language's manifest row, used for the header.
- **Filters**:
  - `appFilterOptions` is an "every app" option (empty-string value `ANY_APP`) plus the app registry.
  - `appChoice` maps `ANY_APP` to `undefined` (no filter) in the store.
  - `useListUrlState` keeps the `text` and `app` filters and the page in the URL.
  - `handleSearch` resets to page 1, syncs the URL and searches.
- **Search**: `localesStore.watchSearchEntries({ onError })` returns `search` and `searchError`. `loadFailed` is true only when the search failed and no rows are on screen. In that case the page says so instead of "no entries yet".
- **Add flow**: `entryFormOpen`, `entryDialog` and `handleAdd`. `handleAdd` calls `addEntry(tag, app, entry)`, then closes the dialog, toasts, and runs `search(true)` together with `refreshRunningLocale`. On failure it calls the dialog's `applyServerErrors`, and anything it can't map goes to `reportAddError`, which blocks the dialog in place.
- **Import flow**: `importOpen` with its own `useBlockingError` state (`importError`, `importErrorType`).
- **Row editing state**:
  - `drafts` holds a local value per row id.
  - `rows` is a non-reactive `Map` of `LocaleEntry` for rows typed into, so they can still be saved after leaving the page.
  - `saves` (`useCellSaves`) allows one write per row at a time and queues later ones.
  - `savedRows` marks rows whose save just landed, for the check mark.
  - `rowActionError` is a single alert above the table for inline-edit and delete failures.
- **`tableHeaders`**: localized columns for app, key, value (40% width), updated-at and a synthetic `actions` column.
- **`rowActionSize`**: from `useTouchFriendlySize`, so row buttons get larger on touch/small screens.
- **`session`**, **`useLeaveGuard`**, **`singleFlight`**, **`useDialogStore`**, **`downloadBlob`** and **`expandEntries`** are imported. The visible part of the file shows no use of them. Their roles (leave prompts, import/export) are in the part not shown.

## Relationships
- `src/modules/locales/store.ts` (`useLocalesStore`): supplies `capabilities`, `apps`, `filters`, `pageItemList`, `pageCurrent`, `entriesPageTotal` and `loading`. Its actions are `watchSearchEntries`, `fetchLanguage`, `fetchApps` and `addEntry`.
- `src/modules/locales/composables/use-cell-saves.ts`: provides the per-row write serialization.
- `src/modules/locales/dictionaries.ts`: provides `expandEntries` and the `DictionaryRow` type.
- `src/modules/locales/components/EntryFormDialog.vue`: the add-entry dialog. The view reaches its `applyServerErrors` through a ref.
- `src/modules/locales/components/EntriesImportDialog.vue`: the import dialog.
- `src/kernel/registry.ts` and `src/infrastructure/utils/logger.ts` are listed as graph neighbors. The visible part of the file doesn't import them directly.
- Tests: `locale-entries-view.spec.ts`, `locale-entries-url.spec.ts`, `locale-entries-history.spec.ts` and `confirm-once.spec.ts` (all under `src/modules/locales/tests/`) cover this view or behavior it relies on.

## Notes
- Keys render disabled because a key is identity. Changing one is a delete plus an add, and the API refuses that shortcut.
- The tag is seeded into `filters` synchronously, after `useListUrlState` is set up and before `watchSearchEntries`. The first search therefore can't fire without the tag. The `useListUrlState` call comes first because a URL link that names a filter replaces the whole filter object.
- `ANY_APP` is a real empty string, not `undefined`. Vuetify treats an item with no value as "use the title", which once sent the title to the API.
- Search failures are toasts (ambient errors). Write failures are inline blocking errors. Stale dialog errors are cleared each time a dialog opens.
- `fetchApps` runs only if the registry is empty.
