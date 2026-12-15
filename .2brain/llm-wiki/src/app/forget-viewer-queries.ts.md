---
source: src/app/forget-viewer-queries.ts
generated_at: 2026-12-14T09:51:02.805084+00:00
model: claude-code:claude-sonnet-5-5
---

# src/app/forget-viewer-queries.ts

## Purpose
Ensures the next signed-in person never sees data cached for the previous one. When the signed-in viewer leaves or is replaced, it empties the shared TanStack query cache and clears held `ETag`s. Query keys carry no viewer and `staleTime` is an hour, so without this a list one person read would be served to the next with no request. It covers the query cache for every module, so CRUD modules need no code of their own.

## Key elements
- `forgetQueriesOnViewerChange(router)`: the only export. It registers two Vue `watch`ers on `session.viewer?.id`. Both do nothing when `previous === undefined`, which covers the first sign-in. A refresh of the same person doesn't change the id, so it doesn't trigger them either.
  - **Sync watcher** (`flush: 'sync'`): runs inside the change itself. It calls `clearEtags()`, then goes through every query in the cache:
    - Queries with observers are emptied in place with `query.reset()`, so their observers keep working.
    - Running `fetchAny` calls are removed once they settle (`dropWhenSettled`).
    - All other queries are removed.
  - **Post-flush watcher** (`flush: 'post'`): refetches active queries that have no data and are idle (`refetchQueries`). It skips this if `canAccess(router.currentRoute.value.meta, { isAuth, can })` says the new visitor may not be on the current page, since the read would only be a 401.
- `isRunningCall(query)` (private): true when `queryKey[1] === 'any'` (the toolkit's `[resource, 'any', …]` layout) and the fetch status is not idle. It checks the key because a keyed write has `gcTime` above 0, so `gcTime` alone would miss it.
- `dropWhenSettled(query)` (private): removes the entry after `query.promise` settles, whether it resolves or rejects.

## Relationships
- `tests/unit/kernel/route-access.spec.ts` is a graph neighbor. This file imports `canAccess` from `@/kernel/route-access.ts`, which that spec's name suggests it covers, but the spec's contents are not visible here.
- `src/modules/account/tests/oauth-callback-view.spec.ts` is a graph neighbor. Nothing in this file refers to it directly.
- Only `currentRoute` is read from the `Router` (typed `Pick<Router, 'currentRoute'>`).

## Notes
- Running `fetchAny` calls are deliberately not cancelled. Cancelling one would make its caller's promise resolve with nothing. This includes the request whose 401 ended the session.
- It does not reset a store's own refs (`useResetOnViewerChange`) or a page's own values, because the layout remounts the page.
- Watchers are keyed on the id only, so changes to other viewer fields don't trigger a reset.
- Security background is in `docs/understand/security.md#when-the-person-changes`.
