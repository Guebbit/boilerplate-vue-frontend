---
source: src/modules/locales/views/LocaleEntries.vue
generated_at: 2026-12-14T10:50:30.579624+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/locales/views/LocaleEntries.vue

## Purpose
Route view for `/locales/:tag`. It shows one language's translation entries in a paginated, searchable table with inline value editing. It also lets users add entries and import them. After each successful write it refreshes the running app's own dictionary for that language, so an edit shows up without a reload.

## Key elements
- **Component name**: a separate `<script>` block sets `name: 'LocaleEntriesPage'`, because `<script setup>` cannot declare a name.
- **`tag`**: computed from `route.params.tag`. It is also written into `filters.value.tag` so the store's search cache keys on it.
- **`historyTo`**: a link to the audit log filtered on this language, built with `useHistoryLink(tag)`. It is hidden without `read:AuditLog` or on builds with no audit log.
- **`capability`**: this language's manifest row, used for the header. It is absent until the manifest loads.
- **`search` / `searchError` / `loadFailed`**: `search` and `searchError` come from `localesStore.watchSearchEntries`, whose `onError` toasts via `notifyErrorMessages`. `loadFailed` is true only when the search failed and no rows are on screen, so the page shows an error state instead of "no entries yet".
- **`appChoice` / `appFilterOptions`**: the app select. The "every app" option uses `''` as a real value, because Vuetify read an item with no value as "use the title". `''` maps to `undefined` (no filter) in the store.
- **`syncUrl`**: from `useListUrlState`. It keeps the text and app filters and the page in the URL, and `handleSearch` calls it.
- **`handleSearch`**: resets to page 1, syncs the URL and searches.
- **`handleAdd`**: adds an entry through `localesStore.addEntry`. On success it closes the dialog, toasts, then runs `search(true)` and `refreshRunningLocale(tag)`. On failure it tries `entryDialog.applyServerErrors` to map the error to a field (e.g. a duplicate key) and otherwise calls `reportAddError`.
- **`tableHeaders`**: computed, localized columns (app, key, value, updatedAt, and a synthetic `actions` column rendered by a slot).
- **Blocking-error state**: three `useBlockingError()` instances, for the add dialog, the import dialog and row actions (inline edits and confirmed deletes). The add and import errors clear when their dialog opens. The row-action error is shown in one alert above the table, while the list's own search failure stays a toast.
- **Row-edit state**: `drafts` holds the local draft per row id so a blur can tell "changed" from "clicked through". `rows` is a non-reactive `Map` of every row a value was typed into, so it can still be saved after it leaves the page. `savedRows` drives the check mark after a save. `saves` (`useCellSaves`) allows one write per row at a time and queues the next one.
- **Other imports in view**: `useLeaveGuard`, `useDialogStore`, `singleFlight`, `useTouchFriendlySize` (`rowActionSize`), `expandEntries`, `downloadBlob`, `formatDateTime`, `routerLinkI18n` and `useSessionStore` are imported for the rest of the template and handlers.

## Relationships
- **`src/modules/locales/store.ts`** (`useLocalesStore`): supplies the state (`capabilities`, `apps`, `filters`, `pageItemList`, `pageCurrent`, `entriesPageTotal`, `loading`) and the actions `watchSearchEntries`, `fetchLanguage`, `fetchApps` and `addEntry`.
- **`src/modules/locales/components/EntryFormDialog.vue`**: the add-entry dialog. The page holds a ref to it for `applyServerErrors`.
- **`src/modules/locales/components/EntriesImportDialog.vue`**: the import dialog, opened through `importOpen`.
- **`src/modules/locales/composables/use-cell-saves.ts`**: serializes per-row saves.
- **`src/modules/locales/dictionaries.ts`**: provides `expandEntries` and the `DictionaryRow` type.
- **`src/infrastructure/utils/logger.ts` and `src/kernel/registry.ts`**: graph neighbors. This part of the file shows no direct use of either.
- **Tests**: `src/modules/locales/tests/confirm-once.spec.ts`, `locale-entries-history.spec.ts`, `locale-entries-url.spec.ts` and `locale-entries-view.spec.ts` cover this view.

## Notes
- Keys render disabled in the table because a key is the entry's identity. Changing one would be a delete plus an add, and the API refuses that shortcut.
- `useListUrlState` must run before `filters.value.tag` is seeded, because a URL link that names a filter replaces the whole filter object.
- A `watch(tag)` resets the page to 1, clears `drafts` and `rows`, and re-runs the search. A second `watch(tag, …, { immediate: true })` fetches that one language's manifest row. The app registry is fetched only if `apps` is empty.
- Background read failures (`fetchLanguage`, `fetchApps`) are toasted through `useAmbientError`, since those reads have no form to show an inline error.
- After writes, `refreshRunningLocale` (from `@/infrastructure/locale-overrides.ts`) re-merges the language into the live i18n dictionary.
- Row-action buttons use a touch-friendly size below the `sm` breakpoint to meet WCAG touch-target guidance.
