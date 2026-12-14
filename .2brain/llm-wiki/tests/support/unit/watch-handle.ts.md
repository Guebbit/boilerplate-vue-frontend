---
source: tests/support/unit/watch-handle.ts
source_sha256: d64316fa50e547c5d2673c8a673b68ef0e91196b3d799a98cb6aa15df0e69cfd
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-14T08:53:55.738592+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/support/unit/watch-handle.ts

## Purpose
Provides a shared test helper that builds a stand-in `IWatchHandle` for specs that mock a store's `watchTarget`/`watchOne` (e.g. `useX`, `watchProduct`). With it, the component under test never sets up a real TanStack watcher. In vue-toolkit 5, watchers return the watched `data` and its fetch state alongside `{ stop, refetch, suspense, error }`, not a bare stop function. This factory replaces several specs that each hand-rolled the same shape.

## Key elements
- `noopWatchHandle<T>()` returns an `IWatchHandle<T | undefined>` for a handle that never fetched:
  - `data`: a computed that is always `undefined`.
  - `isFetching`: `ref(false)`.
  - `isPending`: `ref(true)`.
  - `dataUpdatedAt`: `ref(0)`.
  - `stop`: a no-op function.
  - `refetch` and `suspense`: both resolve `undefined`.
  - `error`: `ref(null)`.

## Relationships
- Imports `computed` and `ref` from `vue`.
- Imports the `IWatchHandle` type from `@guebbit/vue-toolkit`.
- No graph neighbors are listed. The file is meant to be used as a mock return value in unit specs.

## Notes
- The handle is static. `data` is a fixed computed returning `undefined`, so tests cannot push data through it. They need their own handle for that.
- `isPending` is `true`, while `isFetching` is `false`. This models "never fetched".
