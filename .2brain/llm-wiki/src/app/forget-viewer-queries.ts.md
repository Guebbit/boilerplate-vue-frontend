---
source: src/app/forget-viewer-queries.ts
source_sha256: 47051bfdd13d649a4d85b2ad5cf094af51526a6eaa9ae1c6d776a0964ee6c0a8
context_sha256: 374f3f9a463cdde0c7d70c183a0bb3d52a3527c231da2269008ec8b40eaf23b3
generated_at: 2026-12-19T06:07:58.582364+00:00
model: claude-code:claude-sonnet-5-5
---

# src/app/forget-viewer-queries.ts

## Purpose
Makes sure the next signed-in person never sees data cached for the previous one. When the signed-in viewer leaves or is replaced, this file empties the shared TanStack query cache and clears all held `ETag`s. This is needed because toolkit query keys carry no viewer and `staleTime` is an hour, so cached lists would otherwise be served to the next person with no request. It applies to every module, so a CRUD module needs no code of its own.

## Key elements
- **`forgetQueriesOnViewerChange(router)`** (exported): installs two watchers on `session.viewer?.id`. It only needs `router.currentRoute`.
  - **Sync watcher** (`flush: 'sync'`):
    - Skips when there was no previous id, so the first sign-in and a refresh of the same person do nothing.
    - Calls `clearEtags()`.
    - Walks `queryClient.getQueryCache().getAll()`. A query with observers is emptied in place with `query.reset()`. A running `fetchAny` call is handled by `dropWhenSettled`. Every other query is removed.
  - **Post-flush watcher** (`flush: 'post'`):
    - Skips when there was no previous id.
    - Skips when `canAccess(router.currentRoute.value.meta, { isAuth, can })` is false for the new visitor, since the read would only be a 401.
    - Otherwise calls `refetchQueries` for `active` queries that have no data and are idle.
- **`isRunningCall(query)`** (internal): true when `queryKey[1] === 'any'` and the fetch status isn't `idle`. This covers writes, throwaway reads, and the request whose 401 ended the session.
- **`dropWhenSettled(query)`** (internal): removes the query from the cache once `query.promise` settles, whether it resolves or rejects.

## Relationships
- `tests/unit/kernel/route-access.spec.ts` is a graph neighbor. This file calls `canAccess` from the route-access kernel module, which that spec relates to. The file content does not show the spec directly.
- `src/modules/account/tests/oauth-callback-view.spec.ts` is a graph neighbor. The file content shows no direct interaction with it.

## Notes
- Running `fetchAny` calls are deliberately not cancelled. Cancelling would make the caller's promise resolve with nothing. Their cache entries are removed after they settle.
- Detection depends on the toolkit's key layout (`[resource, 'any', …]`). `gcTime` alone would miss keyed writes.
- Observed queries are reset instead of removed because `remove` tells no observer.
- Not covered here: a store's own refs (`useResetOnViewerChange`) and a page's own values, since the layout remounts the page.
- The sync flush runs the clearing inside the change itself, before any store, badge or page reacts.
- The `refetchQueries` call is deliberately left as a floating promise, because it never rejects without `throwOnError`.
- The module header points to `docs/understand/security.md#when-the-person-changes` for background.
