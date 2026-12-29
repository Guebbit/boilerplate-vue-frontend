---
source: src/app/router/fresh-page.ts
source_sha256: 17abe5f1b076556605088ea2a81dfe32f68b3e7f66dd0bf029a6d04558115651
context_sha256: 8b6bfc61ab1ecaf44f25de7977962dd75460559f2ff365c68bc102e5b0abfbf2
generated_at: 2026-12-29T05:06:17.311843+00:00
model: claude-code:claude-sonnet-5-5
---

# src/app/router/fresh-page.ts

## Purpose
Ensures a page never outlives the person it was for. When the session's viewer goes from somebody to nobody (in this tab or another), the app loads a fresh page from the server so everything held in memory is discarded. It also replays toast messages that the previous page left behind. It is the single place where every end of a session is handled: one watch on the viewer and one router navigation guard.

## Key elements
- `loadFreshPageWhenNobody(router)`: the only export. It's called once, after `forgetQueriesOnViewerChange`. It does the following:
  - Reads and clears the stored farewell messages from `sessionStorage`, using the `sessionFarewell` key. Once the router is ready, it adds them as notifications if they validate as `string[]`.
  - Installs a synchronous (`flush: 'sync'`) watch on `session.viewer?.id`.
  - Installs `router.beforeEach` and `router.afterEach` hooks.
  - Installs a `pageshow` listener.
- `canLoad()` (internal): resolves to whether a fresh page can load. It waits for a `HEAD` request to `import.meta.env.BASE_URL` (the site must answer with status < 500), and for the running TanStack queries to settle. The wait is capped by an `AbortSignal.timeout` of `LONGEST_WAIT_MS` (2000 ms).
- `load(to?)` (internal): registers a one-shot `pagehide` handler that saves the non-persistent notification messages to `sessionStorage`. It then calls `location.reload()` if the target path and search equal the current ones, and `location.replace()` otherwise. A hash-only difference would only scroll, so it is treated as the same address.
- `isMessages` (internal): type guard for the stored value.
- State flags: `ending` (the pending `canLoad` promise), `isNavigating`, `isDue`, `isOwed`, `hadSomebody`.

## Relationships
- Uses `useSessionStore` (`viewer`, `unconfirmedEnd`, `isEnding`), `queryClient` (to find fetching queries), `useNotificationsStore` from `@guebbit/vue-toolkit`, and `readJson`/`writeJson` with `BROWSER_STORAGE_NAME` for the farewell messages.
- It depends on `forgetQueriesOnViewerChange` being set up first. It waits for the calls that function leaves running.
- The neighbor `tests/unit/scripts/e2e/cypress-spec-globs.spec.ts` is related only through the dependency graph. Nothing in this file's content shows an interaction with it.

## Notes
- When the viewer becomes undefined, existing notifications are hidden. Messages added after that point are kept and carried across the reload.
- If `session.unconfirmedEnd` is set (the server did not confirm the sign-out), no load happens. `isOwed` is set, and the load happens on the next navigation after a viewer exists again. The guard deliberately waits for sign-in to finish, because a second-factor step needs this page's memory.
- If `canLoad` resolves false (the site doesn't answer), the app continues as a guest and `isOwed` is set. `session.isEnding` is reset only if no newer end has replaced that `ending` promise.
- If the site answers during a navigation that already passed the guard, `isDue` is set and the load happens in `afterEach`.
- While `ending` is pending, `beforeEach` blocks the navigation. It reloads at the target `to` if loading is possible, and lets the navigation through otherwise.
- The `pageshow` handler reloads when the page was restored from the bfcache (`persisted`) and had a viewer at some point. `hadSomebody` is set on the watch's first firing, so it records that the viewer was observed rather than that someone was signed in.
- The errors from the first navigation are swallowed when restoring messages, because the error page explains itself.
- Error toasts are not reliably typed as errors. For that reason, messages are filtered by `persistent` rather than by type.
