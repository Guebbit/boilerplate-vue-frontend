---
source: src/modules/locales/store.ts
source_sha256: 8e9871ddcc63ef510959f734fb576620e2fc6f442ccbcc2bd147c7f031b3899f
context_sha256: c2642b1d7383c8ff3cf678936d259e02530041b610149906cc36212564d66bed
generated_at: 2026-12-29T06:04:16.138947+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/locales/store.ts

## Purpose
Pinia store (`useLocalesStore`, id `'locales'`) for the translation admin surface. It has two halves: **languages**, which are read from the manifest or one at a time and written through explicit wrappers that fold the API's answer into the local list, and **one language's entries**, a paginated CRUD resource built on the toolkit's `useStructureCrudApi`. It deliberately never touches the running app's i18n dictionaries.

## Key elements
- `useLocalesStore`: the `defineStore` setup function. It exposes the entries pagination and filter state from the toolkit, plus the language and app state below.
- `LocaleEntriesFilters` (`tag`, `text`, `app`): the search criteria for entries. `tag` is inside the filters object so the toolkit's search cache is keyed per language.
- `listEntriesOf` (module-private): uses `listAppLocaleEntries` when an app is picked and `listLocaleEntries` otherwise, because the API keeps the app in the path.
- `fetchApiDictionary` and `fetchBundledDictionary` (module-private): flatten the backend's deployed dictionary (via `getLocaleDictionary`) and this frontend's bundled dictionary (via `loadBundledDictionary`) into `key → value` maps. They are used to show the text an entry overrides. The API one resolves to `{}` on any error, which covers a 404 for a dynamic-only language.
- `capabilities`, `defaultLocale`, `fallbackLocale`: the manifest state, filled by `fetchLanguages`.
- `apps`, `ownApp`, `backendApp`, `appLabel`, `fetchApps`: the app registry read from the API. `ownApp` comes from `localeApp()`. `backendApp` is the id of the registry entry whose kind is `LocaleAppKind.backend`. `appLabel` falls back to the id.
- `fetchLanguage`: loads one language and upserts it into the list.
- `upsertLanguage`: replaces the row with the same tag and keeps the list sorted by tag.
- `readAgain`, `refreshLanguage`, `resolveAfterRefresh`: re-read a language after an entry write. `resolveAfterRefresh` still resolves with the write's result if the re-read fails.
- `invalidateEntrySearches`: invalidates `[resourceKey, 'search']` by key prefix, covering every cached search page of every language.
- The file also imports the API calls for creating, updating, activating, deactivating and deleting languages. Others cover entry create, replace and delete, bulk import and update, and entity translations. The visible part of the file doesn't show how the store wraps them.

## Relationships
- `@api` and `@types`: the HTTP client functions and the types the store is built on.
- `./dictionaries.ts`: provides `flattenDictionary` and the `DictionaryRow` type.
- `@/infrastructure/*`: provides the shared `queryClient`, `localeApp`, `forgetEtag`, the session store, and the `already-done` and `errors` helpers (`orAlreadyDone`, `orAlreadyGone`, `hasErrorCode`, `isPreconditionFailed`).
- `@guebbit/vue-toolkit`: provides `useStructureCrudApi`.
- `LocaleEntries.vue`: the store's comments say it owns `applyLiveOverrides`, which reloads the live dictionaries after an edit. That is why the store doesn't do it.
- `src/modules/locales/` composables, views, `index.ts` and `tests/` (including `store.spec.ts`) are graph neighbors of this store. The visible part of the file doesn't show how each one uses it.
- `src/kernel/registry.ts` and `scripts/lighthouse/evaluate.ts` are also neighbors. The visible part of the file doesn't show how they relate to it.

## Notes
- Search pages are never patched locally. Writes that bypass the toolkit's `createTarget` (`addRecord`, bulk imports) invalidate them by hand with `invalidateEntrySearches`.
- A language's write answer is folded straight into `capabilities` with no refetch. Entry writes do trigger a re-read of the language, because its count and revision change.
- Entry writes take the language tag as well as the row id, so they are explicit wrappers rather than the toolkit's generic `createOne` family.
- The store avoids importing `i18n` runtime state, so that importing this module doesn't couple callers to boot order.
