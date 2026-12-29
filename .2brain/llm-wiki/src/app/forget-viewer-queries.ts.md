---
source: src/app/forget-viewer-queries.ts
source_sha256: 808bd52bd35e7b93a22b7de45dd14958c5ed891c5e84c49d6a1c7a82fd7eccd7
context_sha256: 374f3f9a463cdde0c7d70c183a0bb3d52a3527c231da2269008ec8b40eaf23b3
generated_at: 2026-12-29T05:49:43.528157+00:00
model: claude-code:claude-sonnet-5-5
---

# src/app/forget-viewer-queries.ts

## Purpose
Prevents one person's cached data from being served to the next person. Toolkit query keys carry no viewer and `staleTime` is an hour, so without this a list one person read would be served to the next with no request. When the signed-in viewer leaves or is replaced, this file clears the shared query cache and held ETags. It then refetches the pages still on screen. It covers every module, so CRUD modules need no code of their own.

## Key elements
- **`forgetQueriesOnViewerChange(router)`** is the only export. It takes a router (only `currentRoute` is used) and registers two watchers on `session.viewer?.id`. Both do nothing when the previous id is `undefined`, so the first sign-in is ignored. A refresh of the same person doesn't change the id, so it doesn't fire either.
  - **Sync watcher** (`flush: 'sync'`), which runs inside the change itself:
    - Calls `clearEtags()`.
    - Walks `queryClient.getQueryCache().getAll()`.
    - A query with observers is emptied in place with `query.reset()`, so its observer stays attached.
    - A running `fetchAny` call is handed to `dropWhenSettled`.
    - Any other query is removed.
  - **Post-flush watcher** (`flush: 'post'`):
    - Builds a visitor from `session.isAuth` and `session.can`.
    - Returns early if `canAccess(router.currentRoute.value.meta, visitor)` is false, because the read would only be a 401.
    - Otherwise calls `queryClient.refetchQueries` for `active` queries that have no data and are idle.
- **`isRunningCall(query)`** is a private helper. It is true when `queryKey[1] === 'any'` and `fetchStatus !== 'idle'`. It relies on the toolkit's `[resource, 'any', …]` key layout.
- **`dropWhenSettled(query)`** is a private helper. It removes the query from the cache once `query.promise` settles, whether it resolves or rejects.

## Relationships
- `@/infrastructure/http/etag.ts`: `clearEtags()` drops the record versions the previous person read.
- `@/infrastructure/query-client.ts`: supplies the shared `queryClient` that is cleared and refetched.
- `@/infrastructure/session.ts`: `useSessionStore()` supplies `viewer`, `isAuth` and `can`.
- `@/kernel/route-access.ts`: `canAccess` decides whether the new visitor may be on the current route before refetching. `tests/unit/kernel/route-access.spec.ts` is the neighboring test for that module.
- `src/modules/account/tests/oauth-callback-view.spec.ts` is a graph neighbor of this file. The file content shows no direct interaction with it.
- The docs reference is `docs/understand/security.md#when-the-person-changes`.

## Notes
- Running `fetchAny` calls (writes, throwaway reads, or the request whose 401 ended the session) are not cancelled. Cancelling would make the caller's promise resolve with nothing. They are removed after they settle.
- Watched queries use `reset()` instead of `remove()`, because a removed query would never notify its observer.
- Not covered here: a store's own refs (`useResetOnViewerChange`) and a page's own values. The layout rebuilds the page, and the end of a session loads a new one.
- The `void refetchQueries(...)` call has an eslint-disable for floating promises. It is safe because `refetchQueries` never rejects without `throwOnError`.
