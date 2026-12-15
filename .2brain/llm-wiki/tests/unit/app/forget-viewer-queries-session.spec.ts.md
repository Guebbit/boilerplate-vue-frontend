---
source: tests/unit/app/forget-viewer-queries-session.spec.ts
source_sha256: 48584a4c12468245b1afe0803aea0367e071e196a0c523987292434a994b213c
context_sha256: 176bcf15027e31dfdab92f655c9699f17d1eda423289cdda393d0f573da05e0d
generated_at: 2026-12-14T12:08:47.692744+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/app/forget-viewer-queries-session.spec.ts

## Purpose
Unit spec for `forgetQueriesOnViewerChange`, run through the real interceptor chain against MSW's node interceptor, in both session modes (JWT bearer and httpOnly cookie). It checks that when a request's own 401 ends the session, the cache drop that follows does not cancel that in-flight request. Otherwise its caller would see a success with nothing in it. It is modelled on `src/modules/account/tests/session-refresh.spec.ts`. The file is tagged `// requires-module: account`.

## Key elements
- `API` / `scenario` / `handlers`: the base URL `http://api.test` and a mutable `scenario.publicRead` flag. The MSW handlers make `GET /orders` return 401 for any request, except that it returns `{ items: ['public'] }` when `publicRead` is set and no `authorization` header is sent. `POST /account/refresh` always returns 401.
- `boot(mode)`: resets modules, stubs `VITE_API_URL`, and dynamically imports the app pieces so they share one fresh copy. It does the following:
  - registers the account session credential;
  - installs the interceptors;
  - sets the credential mode, using `startCookieSession()` for cookie or `setAccessToken('token')` for jwt;
  - seeds a customer viewer in the session store;
  - calls `forgetQueriesOnViewerChange` with a stubbed router.

  It returns `orvalMutator`, `queryClient`, a `fetchAny` from `useStructureRestApi({ resourceKey: 'probe' })` in `@guebbit/vue-toolkit`, and the session store.
- `beforeEach`: adds the handlers to the MSW server, creates a fresh Pinia, resets `publicRead`, and stubs `BroadcastChannel` as `undefined`.
- Write case (`describe.each` over jwt and cookie, `it.each` over unkeyed and keyed options): `fetchAny` must still reject with status 401. After that, `session.isAuth` is false and the `['probe']` query cache has no entries.
- Public read cases:
  - jwt: resolves with the guest replay `{ items: ['public'] }`.
  - cookie: rejects with 401, because the cookie is sent on every request and nothing is replayed.

## Relationships
- `tests/support/unit/install-interceptors.ts`: `installInterceptors()` is awaited in `boot` to attach the real interceptor chain.
- `tests/support/unit/msw-server.ts`: provides `server`, which gets the per-test handlers in `beforeEach`.
- `tests/support/unit/fixtures.ts`: `aProblem(401, [...])` builds the 401 problem bodies.
- `tests/support/stub.ts`: `asStub` casts the minimal router stub (`currentRoute`) passed to `forgetQueriesOnViewerChange`.

## Notes
- `vi.resetModules()` runs on every boot, so each case gets fresh module-level state. This is why `BroadcastChannel` is stubbed out: each reset would create a new channel, and no case here is cross-tab.
- The cases chain promises and return them, rather than using `async`/`await`.
