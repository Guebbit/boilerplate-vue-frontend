---
source: tests/support/unit/watch-handle.ts
source_sha256: d64316fa50e547c5d2673c8a673b68ef0e91196b3d799a98cb6aa15df0e69cfd
context_sha256: 427c0f763dfce50443f81c9e4f02973fd0643e06ac3f5e7e62ee47ff05707d37
generated_at: 2026-12-14T12:06:31.725403+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/support/unit/watch-handle.ts

## Purpose
A shared test helper that provides a stand-in `IWatchHandle` for specs that mock a store's `watchTarget`/`watchOne` (e.g. `useX`, `watchProduct`). The mount under test then never sets up a real TanStack watcher. Under vue-toolkit 5, watchers return the watched `data` and its `isFetching`/`isPending`/`dataUpdatedAt` state alongside `{ stop, refetch, suspense, error }`. This file builds that shape once, so specs don't each hand-roll it.

## Key elements
- `noopWatchHandle<T>()`: returns an `IWatchHandle<T | undefined>` for a handle that never fetched:
  - `data`: a computed that is always `undefined`.
  - `isFetching`: `ref(false)`.
  - `isPending`: `ref(true)`.
  - `dataUpdatedAt`: `ref(0)`.
  - `stop`: a no-op function.
  - `refetch` and `suspense`: both resolve `undefined`.
  - `error`: `ref(null)`.

## Relationships
- `src/modules/users/tests/user-view.spec.ts` is a neighbor in the dependency graph. It is a spec of the kind this helper is written for, one that mocks a store watcher and needs a handle to return.
- It imports `IWatchHandle` as a type from `@guebbit/vue-toolkit` and `computed`/`ref` from `vue`.

## Notes
- The handle stays in the pending, non-fetching, never-updated state. It cannot simulate loaded data, an in-flight fetch, or an error. A spec that needs those states must build its own handle.
- A fresh handle is created on each call, so refs are not shared between calls.
