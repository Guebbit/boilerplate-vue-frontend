---
source: src/app/forget-viewer-queries.ts
source_sha256: 808bd52bd35e7b93a22b7de45dd14958c5ed891c5e84c49d6a1c7a82fd7eccd7
context_sha256: b677d367e3b03262fdc5209625b407a1e7c174e8e8b2761cba798202a84e399f
generated_at: 2026-12-29T05:05:35.417303+00:00
model: claude-code:claude-sonnet-5-5
---

# src/app/forget-viewer-queries.ts

## Purpose
Makes sure the next signed-in person never sees data cached for the previous one. Toolkit query keys carry no viewer and `staleTime` is an hour, so without this a list one person read would be served to the next with no request. When the signed-in viewer leaves or is replaced, it empties the shared TanStack query cache and drops held `ETag`s for every module, so CRUD modules need no code of their own.

## Key elements
- `forgetQueriesOnViewerChange(router)` is the only export. It takes `Pick<Router, 'currentRoute'>` and starts two watchers on `session.viewer?.id`. Both do nothing when the previous id is `undefined`, so a first sign-in and a refresh of the same person are ignored.
  - **Sync watcher** (`flush: 'sync'`) runs inside the change itself, before any store, badge or page reacts:
    - It calls `clearEtags()`.
    - It then goes through every query in the cache. A query with observers is emptied in place with `query.reset()`, so its observers stay alive. A running `fetchAny` call is handed to `dropWhenSettled`. Every other query is removed with `cache.remove`.
  - **Post-flush watcher** (`flush: 'post'`) runs once rules and badges have settled. If `canAccess(router.currentRoute.value.meta, { isAuth, can })` allows the new visitor on the current page, it calls `queryClient.refetchQueries` for `type: 'active'` queries that have `data === undefined` and are idle.
- `isRunningCall(query)` (internal) is true when `queryKey[1] === 'any'` and `fetchStatus !== 'idle'`. It relies on the toolkit's key layout `[resource, 'any', …]`.
- `dropWhenSettled(query)` (internal) removes the query from the cache after `query.promise` settles, whether it resolves or rejects.

## Relationships
- `tests/unit/kernel/route-access.spec.ts` is the neighbor listed in the graph. It tests `canAccess` from `@/kernel/route-access.ts`, which this file calls to decide whether to refetch.
- Other imports:
  - `@/infrastructure/http/etag.ts` provides `clearEtags`.
  - `@/infrastructure/query-client.ts` provides `queryClient`.
  - `@/infrastructure/session.ts` provides `useSessionStore`, which gives `viewer`, `isAuth` and `can`.
- The module doc points to `docs/understand/security.md#when-the-person-changes`.

## Notes
- Running `fetchAny` calls (writes, throwaway reads, or the request whose 401 ended the session) are not cancelled or reset, because that would make the caller's promise resolve with nothing. They are removed only after they settle. `gcTime` alone is not used to detect them, since a keyed write may have a `gcTime` above 0.
- Watched queries use `reset()` rather than `remove()`, because a removed query would never notify its observer.
- The refetch is skipped on a page the new visitor may not access, since the read would only return a 401.
- It does not cover a store's own refs (`useResetOnViewerChange`) or a page's own values. The layout rebuilds the page, and the end of a session loads a new one.
- The `refetchQueries` promise is deliberately not awaited. The code's comments say it never rejects without `throwOnError`, and the floating-promise lint rule is disabled for that line.
