---
source: src/modules/locales/composables/use-dictionary-aggregation.ts
source_sha256: 95c96137d4e1799b6762f597b520c77b9bcca50f545f6e55794fa2136a3e1eac
context_sha256: 9497e2eb8bc41c5bff581e72501ba86c5f6da10d10c9b96026e112c69c7986ef
generated_at: 2026-12-14T10:43:07.407824+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/locales/composables/use-dictionary-aggregation.ts

## Purpose
Vue composable that owns the dictionary board's read model. It merges four sources (stored entries, the API's deployed baseline, this build's bundled baseline, and page-local pending keys) into per-cell lookups. The board and the cell editor read through it instead of touching the sources, so "what is this cell" has one answer.

## Key elements
- `useDictionaryAggregation(app: Ref<string>)`: the only export. The caller owns `app`. Switching it is a page-level action, and this composable does not reset drafts or the current page.
- **Derived app info**
  - `appKind`: the selected app's kind from the registry, defaulting to `LocaleAppKind.frontend`.
  - `hasBaseline`: true if the app is the store's `ownApp` or a backend app.
  - `languages`: store capabilities whose `source` is not `'static'`, i.e. the writable columns.
  - `appOptions`: `{ value, title: "label (id)" }` options for the app select.
- **Cell lookups**
  - `entryAt(tag, key)`: the stored entry for the shown app, if any.
  - `baselineAt(tag, key)`: the baseline text, if any. The own app uses the bundled baseline, a backend app uses the API baseline, and any other app has none.
  - `isMissing(tag, key)`: true when there is neither an entry nor a baseline.
  - `cellState(tag, key)`: `'entry'`, `'baseline'` or `'missing'`.
- **Board-wide aggregates**
  - `allKeys`: sorted union of pending keys, entry keys and baseline keys across languages.
  - `missingByTag`: count of missing keys per writable language.
- **Loading**
  - `loadBoard()`: fetches apps and languages, then loads every writable language column. On failure it sets `loadFailed` and toasts via `notifyErrorMessages`.
  - `loadLanguage(tag)`: fetches entries, the API dictionary and the bundled dictionary for one language and stores them.
  - `loadFailed`: ref that is cleared when the next `loadBoard` starts.
  - `loading`: passed through from the store.
- **Writes**
  - `putEntry(tag, entry)`: upserts an entry into its column by id.
  - `dropEntry(tag, id)`: removes an entry from its column.
  - `afterWrite(tag)`: reloads the column, refreshes the manifest with `fetchLanguages`, and calls `refreshRunningLocale(tag)`.
- **Pending keys**
  - `addPendingKey(key)`: adds a key that has no entry anywhere yet.
  - `resetPendingKeys()`: clears them.

## Relationships
- `src/modules/locales/store.ts` (`useLocalesStore`): supplies `capabilities`, `apps`, `loading` and `ownApp`. It also provides `fetchApps`, `fetchLanguages`, `fetchAllEntries`, `fetchApiDictionary` and `fetchBundledDictionary`.
- `src/modules/locales/views/LocalesDictionary.vue`: the board view that consumes this composable.
- `src/modules/locales/tests/use-dictionary-aggregation.spec.ts`: tests for this composable.
- `src/modules/locales/index.ts` and `tests/cross-cutting/module-map.spec.ts` are graph neighbors of this file, but nothing in the file content shows how they interact with it.
- `src/infrastructure/utils/logger.ts` is listed as a neighbor, but this file does not import or use it.
- Other imports not in the neighbor list: ticket-based read ordering, refreshing the running locale and error toasting come from the infrastructure helpers `request-ticket`, `locale-overrides` and `errors`, and `@guebbit/vue-toolkit` supplies the notifications store.

## Notes
- **Stale-read protection:** each language column has its own `RequestTickets`. `loadLanguage` stores a result only if no newer read or write of that column landed since it started. `putEntry` and `dropEntry` call `reset()` so an in-flight older read cannot overwrite the applied write.
- **Static-only languages:** they are excluded from `languages` and have no column, because there is no entries collection to write into.
- **Entry filtering:** `entriesByTag` holds entries for all apps. `entriesIndex` filters them to the shown app, so switching apps does not need a reload for entries.
- **Pending keys:** they are not cleared on app switch automatically. The caller must call `resetPendingKeys()`.
- **Error handling:** `loadLanguage` does not catch errors itself. Only `loadBoard` catches and toasts.
