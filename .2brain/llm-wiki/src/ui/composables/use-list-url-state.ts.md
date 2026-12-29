---
source: src/ui/composables/use-list-url-state.ts
source_sha256: bd26857e6e96f6516fbdf910a85a5c2821e975fde511bc2148700b46e5564135
context_sha256: 6be23e3bfaa666b6f70ec9bb48c88b61ac392eecdf5754e49fcc87bba25ed34b
generated_at: 2026-12-29T06:14:22.045976+00:00
model: claude-code:claude-sonnet-5-5
---

# src/ui/composables/use-list-url-state.ts

## Purpose
A Vue composable that mirrors a list page's filters, page and page size into the URL query string. A filtered view can then be bookmarked, reloaded or shared. The store still owns the state. The composable copies the URL into it once on load, then writes it back after each search or page change. It uses `router.replace`, so page changes don't add back-button stops.

## Key elements
- `useListUrlState(options)` hydrates the refs from `route.query` and returns `{ sync }`. It also watches `page` and `pageSize` (when given) and calls `sync` when either changes.
- `ListUrlStateOptions<TFilters>` is the options type:
  - `filters`: a ref whose type must satisfy `AllOptional`.
  - `page`: a 1-based ref.
  - `pageSize?`: an optional ref.
  - `params`: the filters that travel in the URL.
  - `prefix?`: namespaces the query keys as `<prefix>-<name>`, so two lists can share one screen.
- `ListUrlState.sync()` writes the current filters, page and page size into the query. The page calls it after a search it ran itself.
- `UrlParameterKind` is `'string' | 'number' | 'boolean' | readonly string[]`. The array form is a closed enum set.
- `ParametersOf<TFilters>` and `KindsOf` map each filter's type to the kinds allowed for it. A `never`-typed field takes a closed string set.
- `parseUrlParameter(raw, kind)` parses a raw query string as its declared kind. It returns `undefined` when the string isn't valid for that kind:
  - An empty string is invalid for `string`.
  - A non-finite or blank value is invalid for `number`.
  - Only `true` and `false` are valid for `boolean`.
  - A value outside the set is invalid for an enum.
- `forgetListSearches()` empties the filters and resets the page to 1 for every list this tab has shown, then clears the registry.

## Relationships
Its graph neighbors, `scripts/lighthouse/evaluate.ts` and `tests/cross-cutting/module-map.spec.ts`, don't appear in this file's content. No interaction with them is visible here.

The file imports from `vue`, `vue-router` (`useRoute`, `useRouter`) and the `AllOptional` type from `@/ui/types.ts`. A comment points to `app/router/index.ts`, where `router.onError` reports failed navigations.

## Notes
- Hydration only happens if the URL names at least one of the page's own keys (filters, `page` or `pageSize`). In that case the store's filters are replaced wholesale by the URL's values. A bare URL leaves the store alone.
- The URL isn't watched after the initial load, so navigating to the same page with a different query doesn't re-apply it.
- When hydrating, the page size is set before the page, because the toolkit resets the page to 1 when the size changes. An invalid or missing page falls back to 1.
- `sync` writes only non-empty strings, numbers and booleans. `page` is written only when it is above 1. `pageSize` is written only when it differs from its value at setup time.
- `sync` keeps query keys the page doesn't own, such as tracking tags.
- Filter changes are not watched. Only `page` and `pageSize` trigger `sync` automatically, so the page must call `sync` after its searches.
- `forgetListSearches` is meant for a change of user, and it must be called while no list is mounted. A mounted list would write the reset into the URL.
- The reset registry is keyed by `<route name> <prefix>`. Each call to `useListUrlState` overwrites the entry for its route and prefix.
- `router.replace` is fire-and-forget (`void`), with the lint rule disabled for that line.
