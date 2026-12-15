---
source: src/app/forget-viewer-queries.ts
generated_at: 2026-12-15T05:18:25.575708+00:00
model: claude-code:claude-sonnet-5-5
---

# src/app/forget-viewer-queries.ts

## Purpose
Clears everything the shared TanStack query cache and the HTTP ETag store hold for the signed-in person when that person leaves or is replaced. Toolkit query keys carry no viewer and `staleTime` is an hour, so without this the next person would be served the previous person's cached lists with no request. It covers the query cache for every module, so a CRUD module needs no code of its own.

## Key elements
- `forgetQueriesOnViewerChange(router)` is the only export. It registers two Vue watchers on `session.viewer?.id`, using a getter so they fire on the id alone. Both do nothing when the previous id is `undefined`, so the first sign-in and a refresh of the same person are ignored.
  - **Sync watcher** (`flush: 'sync'`): calls `clearEtags()`, then walks `queryClient.getQueryCache().getAll()`.
    - A query with observers is emptied in place with `query.reset()`, so its observers stay alive.
    - A running `fetchAny` call is handed to `dropWhenSettled`.
    - Any other query is removed with `cache.remove`.
  - **Post-flush watcher** (`flush: 'post'`): skips the refetch if `canAccess(router.currentRoute.value.meta, { isAuth, can })` is false, since the read would only be a 401. Otherwise it calls `queryClient.refetchQueries` for `active` queries that have no data and are idle.
- `isRunningCall(query)` is true when `queryKey[1] === 'any'` and `fetchStatus !== 'idle'`. It depends on the toolkit's `[resource, 'any', …]` key layout. `gcTime` alone would miss keyed writes.
- `dropWhenSettled(query)` removes the entry after `query.promise` settles, whether it resolves or rejects.

## Relationships
- `tests/unit/kernel/route-access.spec.ts` is the only graph neighbor. It is the unit test for the `canAccess` rule that this file imports from `@/kernel/route-access.ts`. It does not test this file directly.
- `router` is typed `Pick<Router, 'currentRoute'>`, and only `currentRoute` is read.

## Notes
- Running `fetchAny` calls are not cancelled or reset. Cancelling one would make its caller's promise resolve with nothing. This includes the request whose 401 ended the session. They are removed only after they settle.
- Out of scope: a store's own refs (`useResetOnViewerChange`) and a page's own values (the layout remounts the page).
- The sync flush means the cache is emptied inside the viewer change itself, before any store, badge or page reacts. The refetch waits until after the flush so rules and badges have settled.
- `refetchQueries` never rejects without `throwOnError`. The floating promise is deliberately voided, with an ESLint disable for it.
- More detail is in `docs/understand/security.md#when-the-person-changes`.
