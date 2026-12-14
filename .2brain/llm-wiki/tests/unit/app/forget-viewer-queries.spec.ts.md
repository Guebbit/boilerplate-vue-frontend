---
source: tests/unit/app/forget-viewer-queries.spec.ts
source_sha256: d272d8e709d6c5586867e6e3f65c3275385d5d0b1f31b2f0156820d93dff318e
context_sha256: e25748f30957fe54c918f0639833c29bb9885e9ed69b23de1cb7c898eb1ad031
generated_at: 2026-12-14T08:56:01.491330+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/app/forget-viewer-queries.spec.ts

## Purpose
Unit spec for `forgetQueriesOnViewerChange` (`src/app/forget-viewer-queries.ts`). It checks that when the signed-in person leaves or is replaced, every module's query cache is emptied (mounted watchers are emptied in place, not detached), nothing is requested for a page the new visitor may not be on, and in-flight writes are left to finish. It uses the real notes store and the shared `queryClient`. Only the transport (`orvalMutator`) is mocked.

## Key elements
- `wireModulesIntoCore()`: called at module load to register modules. The file is also tagged `// requires-module: notes`.
- `vi.mock('@/infrastructure/http', ...)`: replaces `orvalMutator` with `vi.fn()`.
- `noteOf(viewer)`: builds a note whose id is the viewer's first letter repeated 24 times (within the 64-character contract limit, even for `guest`).
- `LISTS`: table of watched lists (currently only `notes`), each with its URL, row builder, watcher starter and title reader. Used with `describe.each`.
- `route`: a ref standing in for the stub router's `currentRoute`. `meta.access: 'auth'` marks a private page.
- `answerAsViewer()`: mock transport that answers list URLs with a one-item page, and anything else with a note, both for whoever is signed in when the request arrives. Responses are built with `parseOrvalFixture`.
- `reads(url)`: counts transport calls to a given URL.
- `signInAs(letter)`: calls `signInForTest()`, then `setViewer` with a stub viewer.
- `probe()`: the toolkit's `fetchAny` for a throwaway `probe` resource on `queryClient`. It stands in for the path every store write takes.
- `beforeEach`: fresh Pinia, cleared mocks, signed out, public route, then `forgetQueriesOnViewerChange(asStub({ currentRoute: route }))`.

Scenarios covered:
- The next person never sees the previous person's rows (checked with a sync watcher), and the list is asked for again.
- A record the previous person read is re-fetched.
- On a private page, a mounted watcher is emptied on sign-out, asks nothing, and has no error. The next sign-in then asks once and shows the new rows.
- On a public page, a watcher asks exactly once after sign-out.
- A response still in flight for the previous person stays out of the next person's rows.
- A keyed or unkeyed write whose own call ends the session still rejects with its own failure or resolves with its own answer. It leaves no `probe` cache entry.
- A guest's first sign-in leaves the cache, a running read and a failed watcher alone, and sends no new requests.
- Sign-out followed by the same person signing in again empties once and asks once.
- Refreshing the same person's record drops nothing and sends nothing. This test is cut off in the visible source.

## Relationships
- `src/infrastructure/http/index.ts`: its `orvalMutator` is mocked here.
- `tests/support/unit/fake-session.ts`: `signInForTest` and `signOutForTest` drive session changes.
- `tests/support/unit/fixtures.ts` and `fixtures-notes.ts`: `aProblem` builds the 500 error, and `aNote` builds the notes.
- `tests/support/unit/orval-fixture-schema.ts`: `parseOrvalFixture` shapes the mocked responses.
- `tests/support/stub.ts`: `asStub` makes partial stubs (viewer, router).
- `tests/support/unit/wire-modules.ts`: `wireModulesIntoCore` is called at load.
- `tests/unit/infrastructure/http/http-request.spec.ts`: a neighbor in the graph. No direct interaction is visible in this file.

## Notes
- The transport mock picks its answer from the session viewer at request time, not at test start. That is how the tests detect stale rows.
- Several tests run watchers inside `effectScope()` and call `scope.stop()` at the end to avoid leaks.
- Tests count `orvalMutator` calls before and after an action to check that a request was or was not sent.
- Besides the neighbors above, the file imports the real session store, `queryClient`, etag helpers (`knownEtag`, `onEtagResponse`), the notes module and `@guebbit/vue-toolkit`.
