---
source: src/ui/composables/use-list-url-state.ts
source_sha256: 13f5b126242d8b364b39f12a2b2bd1ec95d41b2062c26be3db42102e8fd2aece
context_sha256: db7a32aaf1f6be7c4256e403080ed2dd6e74841295608cadecd7e337777ee129
generated_at: 2026-12-14T08:30:15.197128+00:00
model: claude-code:claude-sonnet-5-5
---

# src/ui/composables/use-list-url-state.ts

## Purpose
A Vue composable that keeps a list page's filters, page number and (optionally) page size in the URL query string, so a filtered view can be bookmarked, reloaded or shared. The store still owns the state; this file copies the URL into the store once on load and writes the store back to the URL after searches and page changes.

## Key elements
- **`useListUrlState(options)`**: the composable. Hydrates the refs from `route.query` once, sets up a watcher, and returns `{ sync }`.
- **`sync()`**: builds a query from the current filters, page and page size, and calls `router.replace`. Callers invoke it after a search they ran themselves. Page and page-size changes are written automatically by a `watch`.
- **`parseUrlParameter(raw, kind)`**: exported parser for one query string. It returns `undefined` for invalid input: an empty string, a non-finite number, a boolean that isn't `true`/`false`, or an enum value outside the allowed set.
- **`UrlParameterKind`**: `'string' | 'number' | 'boolean'` or a readonly string array (a closed enum).
- **`ParametersOf<TFilters>`**: maps each filter name to a kind that fits its type, via the internal `KindsOf`. A `never`-typed field accepts a closed set.
- **`ListUrlStateOptions`**: takes `filters`, `page`, optional `pageSize`, `params` (the filters that travel in the URL) and optional `prefix`.
- **`ListUrlState`**: the return type, `{ sync }`.

## Relationships
- Imports `useRoute` and `useRouter` from `vue-router`.
- `scripts/lighthouse/evaluate.ts` is listed as a graph neighbor. Nothing in this file shows how the two interact.

## Notes
- **Hydration replaces the filters.** If the URL has at least one of the page's own keys, `filters.value` is set to only what the URL holds. A bare URL leaves the store's state untouched.
- **The URL is not watched after load.** Navigating to the same page with a different query does not re-apply it.
- **Order matters on hydrate.** Page size is set before page, because the toolkit resets the page to 1 when the size changes. An invalid or missing page falls back to 1.
- **`router.replace`, not push.** Page changes do not add back-button stops.
- **Foreign query keys survive.** Keys the page doesn't own (e.g. a tracking tag) are preserved on `sync`.
- **Defaults are omitted.** Page 1 and the initial page size are not written. Empty strings are not written either.
- **`prefix`** namespaces every key as `<prefix>-<name>`, including `page` and `pageSize`, so two lists can share one query string.
- **`filters` typing.** The type requires `Ref<AllOptional<TFilters>>`, because hydration builds filters from any subset of keys. A cast from `Record<string, unknown>` to `TFilters` is justified in a code comment.
- **Navigation errors.** The floating `router.replace` promise is deliberately unhandled. The code comment says vue-router reports failures through `router.onError` (`src/app/router/index.ts`).
