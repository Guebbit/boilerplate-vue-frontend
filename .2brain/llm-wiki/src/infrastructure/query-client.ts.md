---
source: src/infrastructure/query-client.ts
source_sha256: 7132a5b03605e038609e1bac886299ecb9d3f93427b45d91b2a8290903e71609
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-14T08:12:15.140231+00:00
model: claude-code:claude-sonnet-5-5
---

# src/infrastructure/query-client.ts

## Purpose
Defines and exports the single shared TanStack `QueryClient` used by every `useStructureRestApi` / `useStructureSearchApi` / `useStructureCrudApi` store in the app. vue-toolkit 5 keeps no private client, so one shared instance is what allows cross-resource cache invalidation (scoped by `resourceKey`).

## Key elements
- `queryClient`: a `QueryClient` instance with these defaults:
  - queries: `retry: false`, `networkMode: 'always'`
  - mutations: `networkMode: 'always'`

## Relationships
No graph neighbors. Per the file's own documentation, every store call receives this client explicitly through its `queryClient` option.

## Notes
- The client is passed explicitly rather than relying on `VueQueryPlugin` injection. A Pinia store built outside a mounted component (a unit test, or a router guard run before the app tree exists) has no Vue injection context for `useQueryClient()`. Pinia's `app.runWithContext` fallback only works after `app.use(pinia)` on a real mounted app. The explicit option behaves the same in the app entry point and in each store's test file.
- The doc comment says `VueQueryPlugin` is also installed with this same instance, so a direct `useQueryClient()` call (a one-off component read, devtools) finds the same client instead of a second one.
- The defaults override TanStack's, which would retry an active query 3 times and pause while the browser reports itself offline. Stores and their unit tests expect one request per call, with no retry loop to wait out.
