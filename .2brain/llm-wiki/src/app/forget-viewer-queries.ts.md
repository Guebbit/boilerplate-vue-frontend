---
source: src/app/forget-viewer-queries.ts
generated_at: 2026-12-14T08:03:07.460594+00:00
model: claude-code:claude-sonnet-5-5
---

# src/app/forget-viewer-queries.ts

## Purpose
Makes sure the next signed-in person never sees data cached for the previous one. Toolkit query keys carry no viewer and `staleTime` is an hour, so without this a list one person read would be served to the next person with no request. When the signed-in viewer leaves or is replaced, it clears the shared query cache and all held `ETag`s, then refetches the pages still on screen. It is a cache-wide solution, so CRUD modules need no code of their own.

## Key elements
- `forgetQueriesOnViewerChange(router)`: the only export. It registers two Vue `watch`ers on `session.viewer?.id`. The router is only used for `currentRoute`.
  - **Sync watcher** (`flush: 'sync'`): runs inside the change itself. It does nothing when `previous === undefined` (first sign-in) or when the same person refreshes. Otherwise it calls `clearEtags()` and walks every query in the cache:
    - queries with observers are emptied in place with `query.reset()`, so observers stay alive;
    - running `fetchAny` calls are left to finish and removed afterward;
    - all other queries are removed.
  - **Post-flush watcher** (`flush: 'post'`): once rules and badges have settled, it checks `canAccess` on the current route's `meta`, using the session's `isAuth` and `can`. If the new visitor may be on the page, it calls `refetchQueries` for active queries that have no data and are idle.
- `isRunningCall(query)`: true when `queryKey[1] === 'any'` and `fetchStatus !== 'idle'`, meaning a `fetchAny` call that has not settled.
- `dropWhenSettled(query)`: removes a running call's entry once `query.promise` settles, whether it resolves or rejects.

## Relationships
- `tests/unit/kernel/route-access.spec.ts`: the only graph neighbor. It is the unit test for `canAccess` from `@/kernel/route-access.ts`, which this file calls to decide whether to refetch; it does not test this file directly.

## Notes
- Running `fetchAny` calls (writes, throwaway reads, or the request whose 401 ended the session) are deliberately not cancelled or removed immediately. Cancelling one would make its caller's promise resolve with nothing. Detection depends on the toolkit key layout `[resource, 'any', …]`. `gcTime` alone would miss keyed writes, which have `gcTime` above 0.
- `remove(query)` notifies no observer, which is why watched queries use `reset()` instead.
- Not covered here: a store's own refs (`useResetOnViewerChange`) and a page's own values (the layout remounts the page).
- The refetch skips pages the new visitor cannot access, since the read would only return a 401. The floating promise is intentionally voided, with an ESLint suppression, because `refetchQueries` does not reject without `throwOnError`.
- See `docs/understand/security.md#when-the-person-changes` for background.
