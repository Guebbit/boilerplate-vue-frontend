---
source: tests/unit/app/forget-viewer-queries-session.spec.ts
source_sha256: b43364da8095b9287ecbdbb9b74cd5bb9e9eb19c29e08c359513329d78f04b41
context_sha256: 176bcf15027e31dfdab92f655c9699f17d1eda423289cdda393d0f573da05e0d
generated_at: 2026-12-14T08:55:43.000055+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/app/forget-viewer-queries-session.spec.ts

## Purpose
Unit spec for `forgetQueriesOnViewerChange`, run through the real interceptor chain against MSW's node interceptor. It checks that when a request's own 401 ends the admin-key session, the resulting cache drop does not cancel that in-flight request. The caller must still see the 401 rejection, not a "success" with nothing in it.

## Key elements
- `API` / `handlers`: base URL `http://api.test` and an MSW handler where `GET /notes` always returns a 401 problem response (`UNAUTHORIZED`).
- `boot()`: calls `vi.resetModules()` and stubs `VITE_API_URL`, then dynamically imports the transport, session store, admin-key module and session, query client, `forget-viewer-queries`, and `@guebbit/vue-toolkit`. It does the following:
  - registers the admin key's session credential;
  - installs the interceptors;
  - signs in with a key the server refuses;
  - calls `forgetQueriesOnViewerChange` with a stub router (`currentRoute` ref with empty `meta`);
  - returns `orvalMutator`, `queryClient`, a `fetchAny` built via `useStructureRestApi({ resourceKey: 'probe' })`, and the session store.
- `beforeEach`: registers the handlers on the MSW `server`, sets a fresh Pinia, and stubs `BroadcastChannel` as `undefined`.
- Test "a write whose own 401 ends the session" (`it.each`, unkeyed and keyed with `{ key: ['write','1'], forced: true }`): `fetchAny` rejects with `status: 401`, `session.isAuth` is `false`, and the `['probe']` query cache is empty.
- Test "a public read whose session dies under it": rejects with 401 (no replay) rather than resolving with nothing.

## Relationships
- `tests/support/unit/install-interceptors.ts`: `installInterceptors()` installs the real interceptor chain after the credential is registered.
- `tests/support/unit/msw-server.ts`: provides the `server` that serves the 401 handler.
- `tests/support/unit/fixtures.ts`: `aProblem(401, [...])` builds the error body.
- `tests/support/stub.ts`: `asStub` casts the partial router object to the type `forgetQueriesOnViewerChange` expects.

## Notes
- Modules are reset and re-imported on every `boot()`, so each case gets fresh module-level state. This mirrors the wiring in `main.ts`.
- `BroadcastChannel` is stubbed out because each module reset creates a new module-level channel, and no case here is cross-tab.
- The session is the admin key's. A refused key is dropped and the 401 goes back to the caller, with no refresh and no replay.
