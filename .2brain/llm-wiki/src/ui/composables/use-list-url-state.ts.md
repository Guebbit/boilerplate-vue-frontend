---
source: src/ui/composables/use-list-url-state.ts
source_sha256: 13f5b126242d8b364b39f12a2b2bd1ec95d41b2062c26be3db42102e8fd2aece
context_sha256: 6be23e3bfaa666b6f70ec9bb48c88b61ac392eecdf5754e49fcc87bba25ed34b
generated_at: 2026-12-14T11:27:28.174333+00:00
model: claude-code:claude-sonnet-5-5
---

# src/ui/composables/use-list-url-state.ts

## Purpose
A Vue composable that keeps a list page's filters, page number and (optionally) page size in the URL query string, so a filtered view can be bookmarked, reloaded or shared. The store still owns the state. The composable copies the URL into the store once on load, then writes the store back to the URL after searches and page changes.

## Key elements
- `useListUrlState(options)` is the main composable. It hydrates the refs from `route.query`, sets up a watcher, and returns `{ sync }`.
- `ListUrlStateOptions<TFilters>` is the input shape:
  - `filters`: the store's filters ref. Every field must be optional (`AllOptional`).
  - `page`: the current page ref, 1-based.
  - `pageSize`: optional page-size ref.
  - `params`: the filters that travel in the URL, by name.
  - `prefix`: optional. Query keys become `<prefix>-<name>`, so two lists can share one query string.
- `ListUrlState` is the return type: `{ sync: () => void }`. `sync` writes the filters, page and page size into the URL.
- `UrlParameterKind` is `'string' | 'number' | 'boolean' | readonly string[]`. The array form is a closed enum.
- `ParametersOf<TFilters>` maps each filter name to the kind that fits its type. The helper type `KindsOf` enforces this:
  - number → `'number'`
  - boolean → `'boolean'`
  - string → `'string'` or an enum
  - `never` → an enum
  - anything else → `never`
- `parseUrlParameter(raw, kind)` is exported. It parses one query string as its kind and returns `undefined` when the value is invalid:
  - An empty string is invalid for `'string'`.
  - A blank or non-finite number is invalid.
  - Only `'true'` and `'false'` are valid booleans.
  - A value outside the enum is invalid.
- Private helpers: `firstOf` takes the first value of an array-valued query entry. `positiveInteger` accepts integers ≥ 1.

## Relationships
The listed neighbors, `scripts/lighthouse/evaluate.ts` and `tests/cross-cutting/module-map.spec.ts`, are not referenced in this file. Any link to them is through the dependency graph only, and the file shows no direct interaction.

## Notes
- Hydration runs only if the URL contains at least one of the page's own keys (filters, `page` or `pageSize`, with the prefix applied). When it does, it replaces the store's filters entirely with what the URL holds. A bare URL leaves the store alone.
- The URL is not watched after load, so navigating to the same page with a different query does not re-apply it.
- Hydration sets page size before page, because the toolkit resets the page to 1 when the size changes. An absent or invalid `page` falls back to 1.
- `sync` omits empty strings and non-primitive values. It omits `page` when it is 1. It omits `pageSize` when it equals the value captured at setup.
- `sync` keeps query keys the page does not own, such as tracking tags.
- `sync` uses `router.replace`, so page changes don't add back-button entries.
- Only `page` and `pageSize` are watched, and a change to either calls `sync` automatically. After a filter search, the page must call `sync` itself.
- `hydrate` and `sync` use casts (`next as TFilters`, `filters.value as Record<string, unknown>`). The code comment justifies them by the `ParametersOf` and `AllOptional` constraints.
