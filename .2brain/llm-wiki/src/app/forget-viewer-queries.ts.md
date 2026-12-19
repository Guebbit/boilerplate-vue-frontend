---
source: src/app/forget-viewer-queries.ts
source_sha256: 47051bfdd13d649a4d85b2ad5cf094af51526a6eaa9ae1c6d776a0964ee6c0a8
context_sha256: b677d367e3b03262fdc5209625b407a1e7c174e8e8b2761cba798202a84e399f
generated_at: 2026-12-19T04:30:47.594267+00:00
model: claude-code:claude-sonnet-5-5
---

# src/app/forget-viewer-queries.ts

## Purpose
Clears everything cached for the previous user when the signed-in person leaves or is replaced. Toolkit query keys carry no viewer and `staleTime` is an hour, so without this a list one person read would be served to the next person with no request. It covers the query cache for every module, so a CRUD module needs no code of its own. It does not cover a store's own refs (`useResetOnViewerChange`) or a page's own values, because the layout remounts the page.

## Key elements
- **`forgetQueriesOnViewerChange(router)`** is the only export. It takes `Pick<Router, 'currentRoute'>` and registers two watchers on `session.viewer?.id`. Both return early when `previous === undefined`, so a first sign-in does nothing. A refresh of the same person doesn't change the id, so it does nothing either.
  - **Sync watcher** (`flush: 'sync'`):
    - It calls `clearEtags()`.
    - It then walks `queryClient.getQueryCache().getAll()`.
    - A query with observers is emptied in place with `query.reset()`, so its observers stay alive.
    - A running `fetchAny` call is handed to `dropWhenSettled`.
    - Any other query is removed with `cache.remove`.
  - **Post-flush watcher** (`flush: 'post'`):
    - It returns without refetching if `canAccess(router.currentRoute.value.meta, { isAuth, can })` is false for the new visitor.
    - Otherwise it calls `queryClient.refetchQueries` for `type: 'active'` queries that have no data and are idle.
- **`isRunningCall(query)`** (internal) is true when `queryKey[1] === 'any'` and `fetchStatus !== 'idle'`. That identifies an unsettled `fetchAny` call: a write, a throwaway read, or the request whose 401 ended the session.
- **`dropWhenSettled(query)`** (internal) removes the query once `query.promise` settles, whether it resolves or rejects.

## Relationships
- `tests/unit/kernel/route-access.spec.ts` is the only graph neighbor. It is presumably a test of the `canAccess` function that this file calls to decide whether to refetch. The file itself only imports `canAccess`, so that is an inference from the test's name, not something visible here.

## Notes
- Running `fetchAny` calls are not cancelled or reset. Cancelling would make the caller's promise resolve with nothing, so they are removed only after they settle.
- `isRunningCall` depends on the toolkit's key layout `[resource, 'any', …]`. It checks the key rather than `gcTime`, because a keyed write has a `gcTime` above 0.
- Observed queries are reset rather than removed, because `remove` notifies no observer.
- The sync flush makes the cache empty before any store, badge or page reacts to the change.
- The refetch skips pages the new visitor may not view, since the read would only return a 401.
