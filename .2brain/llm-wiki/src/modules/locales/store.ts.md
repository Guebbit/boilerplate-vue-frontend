---
source: src/modules/locales/store.ts
source_sha256: 195cedcc104c02d603a75f74bf30d58dd43cd57c6117711cd69c2cbd4832cc88
context_sha256: 09cdf29c3b5328b8f2830e0b99bae0ccf5064f9795495552d59348487354a1eb
generated_at: 2026-12-14T10:45:12.677763+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/locales/store.ts

## Purpose
Defines `useLocalesStore`, the Pinia store behind the translation admin surface. It has two halves in one `defineStore` setup function. The first is languages: the manifest and single-language reads, plus explicit write wrappers that fold each API answer into the local list. The second is one language's entries, a paginated CRUD resource built on `useStructureCrudApi` from `@guebbit/vue-toolkit`.

## Key elements
- **`useLocalesStore`**: the store, with id `'locales'`.
- **`LocaleEntriesFilters`**: the entries search criteria (`tag`, `text`, `app`). `tag` is deliberately inside the filters object. The toolkit keys its search cache on filters, so a separate tag ref would let two languages share cached pages.
- **Module-level helpers**:
  - `fetchApiDictionary(tag)`: the API's deployed dictionary, flattened to dotted keys. It resolves to `{}` on any error, including a 404.
  - `fetchBundledDictionary(tag)`: this frontend's bundled dictionary, flattened, via `loadBundledDictionary`.
  - `listEntriesOf(tag, app, query)`: calls the per-app route when `app` is set, otherwise the all-apps route.
  - `refreshDictionaryTag(tag)`: re-reads a 1-item page of the all-apps list so the held `ETag` is current. That tag is what an import's `If-Match` carries.
  - `resolveAfterTagRefresh(tag, result)`: refreshes the tag after an entry write and resolves with the write's result even if the refresh fails.
- **Entries state from the toolkit**: `filters`, `loading`, `isLoading`, `pageCurrent`, `pageSize`, `pageTotal` (exposed internally as `entriesPageTotal`), `pageItemList`, `watchList` (as `watchSearchEntries`), `addRecord`, `deleteTarget`, `queryClient`, `resourceKey` and `fetchAny`. It is configured with `resourceKey: 'locales'` and the shared query client.
- **`invalidateEntrySearches()`**: invalidates `[resourceKey, 'search']` by key prefix. It is needed because `addRecord` and bulk imports write to the cache directly and skip automatic invalidation.
- **Language and app state**:
  - `capabilities`: the list of `Language` rows.
  - `apps`: the app registry.
  - `defaultLocale` and `fallbackLocale`: both come from the manifest.
  - `ownApp`: this build's app id, from `localeApp()`.
  - `backendApp`: computed id of the registry app whose kind is `LocaleAppKind.backend`.
  - `appLabel(id)`: the display label, falling back to the id.
- **Loaders and writers visible in this excerpt**:
  - `fetchApps`
  - `fetchLanguages`
  - `fetchLanguage`
  - `upsertLanguage`: replaces the row with the same tag and keeps the list sorted by tag.
  - `createLanguage`
- The file continues with more language and entry operations (`activateLanguage`, `deactivateLanguage`, language updates and other entry writers). Their details are not covered here.

## Relationships
- **`src/modules/locales/dictionaries.ts`**: supplies `flattenDictionary` and `DictionaryRow` for turning nested dictionaries into dotted keys.
- **`@api` and `@types`**: all network calls and request/response types, including `listLocales`, `getLocale`, the entry CRUD calls, and `LocaleAppKind`.
- **Views** (`LocaleEntries.vue`, `LocalesDictionary.vue`, `LocalesList.vue`, `EntityTranslations.vue`) and the composables `use-dictionary-aggregation.ts` and `use-dictionary-cell-editor.ts`: consumers of the store.
- **`index.ts`**: the module entry point.
- **Tests**: `store.spec.ts`, `confirm-once.spec.ts`, `languages-list-actions.spec.ts` and `locales-dictionary-view.spec.ts` are the module's specs. `tests/cross-cutting/module-map.spec.ts` is also a neighbor.
- **`src/kernel/registry.ts`** and **`scripts/lighthouse/evaluate.ts`**: linked in the dependency graph, but this excerpt shows no direct interaction.

## Notes
- The store deliberately never touches the running app's dictionaries. Reloading what the visitor sees after an edit is left to the view (`applyLiveOverrides` in `LocaleEntries.vue`). This keeps imports of the module independent of `i18n` boot order.
- Search pages are invalidated rather than patched locally. A language is one shape everywhere, so write answers are folded into `capabilities` without a refetch.
- A failed `ETag` refresh after an entry write is swallowed on purpose. A stale tag only costs a 412 that "Reload latest" fixes, whereas a rejection would make a retry of the write collide (409).
- The entry writes are explicit wrappers because each needs the language tag as well as the row id, so they are not the generic `createOne` family.
