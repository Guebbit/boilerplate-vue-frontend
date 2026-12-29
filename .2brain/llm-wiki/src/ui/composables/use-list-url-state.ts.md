---
source: src/ui/composables/use-list-url-state.ts
source_sha256: bd26857e6e96f6516fbdf910a85a5c2821e975fde511bc2148700b46e5564135
context_sha256: db7a32aaf1f6be7c4256e403080ed2dd6e74841295608cadecd7e337777ee129
generated_at: 2026-12-29T05:12:56.472771+00:00
model: claude-code:claude-sonnet-5-5
---

# src/ui/composables/use-list-url-state.ts

## Purpose
A Vue composable that keeps a list page's filters, page number and (optionally) page size in the URL query string. This makes a filtered view bookmarkable, reloadable and shareable. The store still owns the state. This file copies the URL into the store once on load, then writes the store back to the URL after searches and page changes.

## Key elements
- `useListUrlState(options)`: the main composable. It takes `filters`, `page`, optional `pageSize`, `params` (which filters travel in the URL, and their kinds) and an optional `prefix`. It returns `{ sync }`.
- `ListUrlStateOptions<TFilters>`: the options shape. `filters` must satisfy `AllOptional<TFilters>`, because hydration builds filters from whichever URL keys are present.
- `ListUrlState`: the return type. `sync()` writes the current filters, page and page size into the query.
- `UrlParameterKind`: how a filter is encoded. It is `'string'`, `'number'`, `'boolean'`, or a readonly string array acting as a closed enum.
- `KindsOf` / `ParametersOf<TFilters>`: type helpers that restrict each filter's declared kind to one that fits its TypeScript type. A `never`-typed field accepts only a closed set.
- `parseUrlParameter(raw, kind)`: exported parser that returns a typed value, or `undefined` when the string is invalid for that kind. Empty strings, non-finite numbers, non-`true`/`false` booleans and values outside the enum all give `undefined`.
- `forgetListSearches()`: exported function that clears the filters and resets the page to 1 for every list this tab has shown, then clears the registry. It is meant for switching to a different person, and the doc says to call it while no list is mounted.
- Internal helpers: `firstOf` (first value of a query entry) and `positiveInteger`.

## Relationships
- Imports `useRoute` and `useRouter` from `vue-router`, and the `AllOptional` type from `@/ui/types.ts`.
- `scripts/lighthouse/evaluate.ts` is listed as a graph neighbor. Nothing in this file's content shows how the two interact.

## Notes
- **Hydration.** It runs once, at composable setup. If the URL has at least one of the page's own keys, the store's filters are replaced (not merged) with the URL's parsed values. A bare URL leaves the store alone. The URL is not watched afterwards, so navigating to the same page with a different query does not re-apply.
- **Order.** Page size is set before the page, because the toolkit resets the page to 1 when the size changes. An invalid or absent page falls back to 1.
- **Writing.** `sync` uses `router.replace`, so page changes do not add back-button entries. It omits empty strings, a page of 1, and a page size equal to its initial value. It preserves query keys the page does not own, such as tracking tags.
- **Auto-sync.** A `watch` on `page` and `pageSize` calls `sync` automatically. Filter changes are not watched, so the page must call `sync()` after a search it ran itself.
- **Prefix.** With `prefix`, every key becomes `<prefix>-<name>`, so two lists can share one query string.
- **Module state.** `shownLists` is a module-level map keyed by route name and prefix. Each call to `useListUrlState` registers a reset function there, and it is never removed except by `forgetListSearches`.
- **Navigation errors.** The `router.replace` promise is deliberately not awaited. Failures are reported through `router.onError`.
