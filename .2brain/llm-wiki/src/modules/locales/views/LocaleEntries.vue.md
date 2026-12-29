---
source: src/modules/locales/views/LocaleEntries.vue
source_sha256: 11a6182ad5818bcf8e8461ac011a57fe6165b18b237102f27ba078765fbbb98c
context_sha256: 33db259cca95f6d6f5067e0ed728349089e5dd78295aae575428aa228405aab6
generated_at: 2026-12-29T06:04:42.302939+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/locales/views/LocaleEntries.vue

## Purpose
Route view for `/locales/:tag`. It shows one language's translation entries as a paginated, searchable table with inline cell editing. It also provides add-entry and import dialogs, and a link to the audit history. Every successful write also refreshes the running app's own dictionary for that language, so an admin sees their edit take effect without a reload.

## Key elements
- **Named component block**: a plain `<script>` sets `name: 'LocaleEntriesPage'`, because `<script setup>` cannot declare a name.
- **`tag`**: computed from `route.params.tag`. A watcher copies it into `filters.tag` and resets the page, drafts, `rows`, `unanswered` and `conflicts`. It then re-runs `search()` and `fetchLanguage`.
- **`historyTo`**: from `useHistoryLink(tag)`, the audit log filtered on this language. It is hidden without `read:AuditLog` or on a build with no audit log.
- **`capability`**: this language's manifest row, used by the header.
- **Filters**: `appFilterOptions` uses an "every app" sentinel (`ANY_APP = ''`, a real empty string rather than `undefined`, so Vuetify doesn't send the title). `appChoice` maps the sentinel to `undefined` in the store. `useListUrlState` keeps text, app and page in the URL, and `handleSearch` resets to page 1 and syncs the URL.
- **Search**: `localesStore.watchSearchEntries({ staleTime: 0, onError })` gives `search` and `searchError`. `shownRows` is empty when a new search failed over placeholder data. `loadFailed` drives an error state in place of "no entries yet".
- **Editing state**:
  - `drafts` holds the local text per row id.
  - `rows` holds each edited row as it was when typing began and as each write answered, so a save still works after the row leaves the page.
  - `unanswered` holds the last text sent with no answer.
  - `conflicts` holds rows a colleague wrote first.
  - `savedRows` drives the check mark after a save.
  - `saves = useCellSaves()` runs one write per row at a time.
- **`rereadIfUnanswered`**: after a write with no response, or a 502/504, it re-fetches the language, since the write may have landed and the count and revision moved. It is skipped if the page was left (`saves.isGone()`).
- **Add dialog**: `entryFormOpen`, `entryDialog` (used for `applyServerErrors`), `addingEntry`, and `handleAdd`. `handleAdd` calls `localesStore.addEntry(tag, app, entry)`. A failure is shown through `useBlockingError` (`addError`) and the dialog stays open.
- **Import dialog**: `importOpen` with its own `useBlockingError` state (`importError`, `importErrorType`). Both dialogs clear stale errors when they open.
- **UI composables**: `useTouchFriendlySize` gives `rowActionSize`. `useLeaveGuard`, `useSessionStore`, `useDialogStore` and `singleFlight` are imported. The visible part of the file does not show how they are used.
- Imports `DataTable`, `ListPagination`, `ListEmptyState`, `InlineErrorAlert`, lucide icons, `downloadBlob`, `formatDateTime`, `expandEntries` and `refreshRunningLocale`. The visible part of the file does not show how these are used.

## Relationships
- **`../store.ts`** (`useLocalesStore`): supplies the reactive state (`capabilities`, `apps`, `filters`, paging) and the actions `watchSearchEntries`, `fetchLanguage`, `fetchApps` and `addEntry`.
- **`../dictionaries.ts`**: `expandEntries` and the `DictionaryRow` type.
- **`../composables/use-cell-saves.ts`**: the per-row serialized write queue.
- **`../composables/refused-save.ts`**: `isUnanswered`, `judgeStored` and `mayHaveMoved` classify the outcome of a save that didn't succeed cleanly. Only `isUnanswered` is used in the visible part.
- **`../components/EntryFormDialog.vue`** and **`EntriesImportDialog.vue`**: the add and import dialogs.
- **`@/infrastructure/utils/logger.ts`**: a listed neighbor. It is not visible in the shown portion of the file.
- **Tests**: `confirm-once.spec.ts`, `dialog-save-lock.spec.ts`, `locale-entries-history.spec.ts`, `locale-entries-url.spec.ts` and `locale-entries-view.spec.ts` cover this view. `tests/unit/scripts/contracts/shared-rules.spec.ts` is a shared contract test that is also related.

## Notes
- The tag is seeded into `filters` before any search runs. It lives inside the filters so the search cache keys on it. `useListUrlState` is set up first, because a URL that names a filter replaces the whole filter object.
- Keys render disabled because a key is the row's identity. Changing one would be a delete plus an add, which the API refuses.
- A failed refresh with rows already on screen keeps those rows and toasts. With no rows, the page shows a load-failed state instead of "no entries yet".
- Background read failures (`fetchLanguage`, `fetchApps`) are toasted through `useAmbientError`, because these reads have no form to host an inline error.
