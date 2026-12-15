---
source: tests/unit/app/forget-viewer-queries.spec.ts
source_sha256: b463711914a9e82b87e12f9a2def3abf9870158dc46579e617f4e141e08c5d25
context_sha256: 6fc7ab1eb16427a038e516e8f954a1b8cb1bd4d041fe0a74225f7002942db0f5
generated_at: 2026-12-14T12:09:08.520368+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/app/forget-viewer-queries.spec.ts

## Purpose
Unit spec for `forgetQueriesOnViewerChange` (`src/app/forget-viewer-queries.ts`). It checks that when the signed-in viewer leaves or is replaced, every module's query cache is emptied. Still-mounted watchers are emptied in place rather than detached. Nothing is requested for a page the new visitor may not be allowed on, and writes already in flight are left to finish. The real notes and users stores and the shared `queryClient` are used. Only the HTTP transport (`orvalMutator`) is mocked.

## Key elements
- `wireModulesIntoCore()` and `vi.mock('@/infrastructure/http', …)`: wire the modules into core and replace the transport with a `vi.fn`.
- `noteOf(viewer)`: builds a note whose id is the viewer's first letter repeated 24 times.
- `LISTS`: the two watched lists (`notes` via `watchNotesSearch`, `users` via `watchSearchUsers`). Each has its URL, a row factory, and a `titles()` reader. `describe.each` runs the same test over both.
- `route`: a ref standing in for the stub router's `currentRoute`. `meta.access: 'auth'` marks a private page.
- `answerAsViewer()`: mocks the transport to answer lists and records with the rows of whoever is signed in when the request arrives. Responses are shaped by `parseOrvalFixture`.
- `reads(url)`: counts transport calls to a URL.
- `signInAs(letter)`: calls `signInForTest()`, then `setViewer` with an id of that letter repeated 24 times.
- `probe()`: the toolkit's `useStructureRestApi({ resourceKey: 'probe', queryClient }).fetchAny`, used to run arbitrary writes.
- `beforeEach`: sets up a fresh Pinia, clears mocks, signs out, resets the route, and installs `forgetQueriesOnViewerChange` with the stub router.

Covered behaviours:
- A new viewer never sees the previous viewer's rows (checked with a synchronous watcher), and exactly one new request is made.
- A record the previous person read is requested again.
- A watcher left mounted on a private page is emptied after sign-out, with no request and no error.
- That watcher stays alive, and the next sign-in triggers exactly one request and shows the new viewer's rows.
- A watcher on a public page is requested exactly once after sign-out.
- A late response for the previous viewer, still on the wire, doesn't leak into the next viewer's rows.
- Keyed and unkeyed writes whose own call ends the session still reject with their own failure or resolve with their answer, and leave no `probe` cache entry.
- The first sign-in from guest leaves the guest cache, a running read and a failed watcher alone. No new requests are sent, and a pending write still resolves.
- Sign-out followed by the same person signing in again empties once and requests once. This test is cut off in the visible part of the file.

## Relationships
- `src/infrastructure/http/index.ts`: `orvalMutator` is mocked in place of the real transport.
- `tests/support/unit/fake-session.ts`: `signInForTest` and `signOutForTest` drive session state. `useSessionStore().setViewer` sets the viewer.
- `tests/support/unit/fixtures-notes.ts`, `fixtures-users.ts` and `fixtures.ts`: `aNote`, `aUser` and `aProblem` supply the data and the error payload.
- `tests/support/unit/orval-fixture-schema.ts`: `parseOrvalFixture` validates mock responses against the API contract.
- `tests/support/stub.ts`: `asStub` casts partial objects, such as the router and the viewer.
- `tests/support/unit/wire-modules.ts`: `wireModulesIntoCore` connects the modules.
- `tests/unit/infrastructure/http/http-request.spec.ts`: a sibling spec for the same HTTP layer.

## Notes
- The header comment `// requires-module: notes, users` marks the modules this spec depends on.
- Sign-out and sign-in are done through the fake-session helpers. Letters, not full ids, identify viewers (`a`, `b`, and `guest` as the fallback).
- Ids are 24 characters long to match a real id and stay within the contract's 64-character limit.
- Watchers are created inside `effectScope()` and stopped with `scope.stop()` at the end of each test.
- `knownEtag` and `onEtagResponse` are imported, but the visible part of the file doesn't use them.
