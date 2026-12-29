---
source: src/app/router/fresh-page.ts
source_sha256: 55ba0d4833ab45ff296ddbbebce0e3d495290911dc85476ea51b48558146b75a
context_sha256: 600db826f2c886e03c8c26bfb820fb1c41e23ff3f1e37d436a76313ff640f025
generated_at: 2026-12-29T05:50:27.172152+00:00
model: claude-code:claude-sonnet-5-5
---

# src/app/router/fresh-page.ts

## Purpose
Ensures a page never outlives the person it was for. When the session's viewer goes from somebody to nobody (in this tab or another), the app loads a fresh page from the server so everything held in memory is discarded. All session endings go through this one module: a single watch on the viewer and a single router navigation guard.

## Key elements
- `loadFreshPageWhenNobody(router)` — the only export. It's called once, after `forgetQueriesOnViewerChange`. It does three things:
  - It reads the messages the previous page stored under `BROWSER_STORAGE_NAME.sessionFarewell` in `sessionStorage`, then clears them. Once the router is ready, it adds the messages to the notifications store. A first navigation that failed is ignored.
  - It installs a synchronous watch on `session.viewer?.id`.
  - It installs `beforeEach` and `afterEach` guards and a `pageshow` listener.
- `canLoad()` — resolves to `true` when the site answers and the running queries have settled. It sends a `HEAD` request to `BASE_URL` with `cache: 'no-store'`, and `status < 500` counts as an answer. It also waits for the promises of queries in `fetching` state. Both waits are bounded by a 2000 ms `AbortSignal.timeout` (`LONGEST_WAIT_MS`).
- `isMessages` — type guard that checks the stored farewell value is a `string[]`, because another build may have written it.
- `load(to?)` — resolves the target URL and registers a one-shot `pagehide` handler. The handler saves the current non-persistent notification messages to `sessionStorage` for the next page. If the target has the same path and query as the current location, it calls `location.reload()`. Otherwise it calls `location.replace()`.
- Internal state flags:
  - `ending` — the pending `canLoad` promise.
  - `isNavigating` — a navigation is under way.
  - `isDue` — the site answered during a navigation that had already passed the guard.
  - `isOwed` — a session ended but no page could load.
  - `hadSomebody` — a viewer has been seen at least once.

## Relationships
- Uses `useSessionStore` (`viewer`, `unconfirmedEnd`, `isEnding`), `queryClient` (to find in-flight queries), `useNotificationsStore` from `@guebbit/vue-toolkit`, `BROWSER_STORAGE_NAME`, and `readJson`/`writeJson` from `safe-storage`.
- The module that signs out sets `session.unconfirmedEnd` when the server didn't confirm the sign-out.
- `forgetQueriesOnViewerChange` must be set up before this function runs, because the calls it waits for are the ones that function leaves running.
- The neighbors `src/modules/account/tests/use-countdown.spec.ts` and `tests/unit/scripts/e2e/cypress-spec-globs.spec.ts` are linked in the dependency graph. The file's content shows no direct interaction with either.

## Notes
- When the viewer becomes undefined, the watch first hides every existing notification, because those belong to the previous person. Messages added after that are kept and carried to the next page.
- If `unconfirmedEnd` is set, no load happens. The module sets `isOwed` so the load happens after the next sign-in.
- If the site doesn't answer, `isOwed` is also set and the app continues as a guest. `session.isEnding` is reset only if no later end has replaced `ending`.
- While `ending` is pending, the `beforeEach` guard blocks the navigation until `canLoad` resolves. If the site answered, it loads the target as a fresh page and cancels the navigation. If it didn't, the navigation proceeds.
- An owed load waits until `session.viewer` exists. This is so a second-factor step can still use the current page's memory.
- A navigation that had already passed the guard when the site answered is handled through `isDue` and `afterEach`.
- On `pageshow` with `persisted` (the bfcache), the page reloads if it ever had a viewer.
- The watch uses `flush: 'sync'` so the waiting begins before any page or store reacts and no navigation slips past it.
- `hadSomebody` is set on the watch's first firing. The `pageshow` reload therefore depends on the watch having fired at least once.
