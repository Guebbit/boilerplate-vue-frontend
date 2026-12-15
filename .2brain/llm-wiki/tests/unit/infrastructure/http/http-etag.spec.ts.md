---
source: tests/unit/infrastructure/http/http-etag.spec.ts
source_sha256: 6d07b8a035e9927626c19cad04a7dd9481ef27bf159441ef3866bb8fdf5ffd68
context_sha256: 182c8ff9fa52c9ff44b3250baacd68c054a1e1fe4c0a5193b94c2ce2234fcac9
generated_at: 2026-12-14T12:18:59.272273+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/infrastructure/http/http-etag.spec.ts

## Purpose
Unit spec that checks conditional-write (`ETag` / `If-Match`) behavior through the real interceptor chain of the HTTP plugin (`@/infrastructure/http`). It runs against MSW's node interceptor, a real HTTP server, rather than a stubbed adapter. What matters here is what actually arrives at the server and the order in which interceptors are registered on the shared axios instance, and a stub can't show either. `etag.spec.ts` covers the same rules on the two interceptors alone.

## Key elements
- `API`: base URL (`http://api.test`). The module is loaded with `VITE_API_URL` stubbed to it, and the handlers are mounted on it.
- `serverVersion`: the version the fake server holds for `/products/p1`. Cases can move it to simulate a record changing under the client.
- `tag(version)`: formats a version as a quoted ETag, for example `"100"`.
- `patchIfMatch`: records the `If-Match` header of every `PATCH /products/p1`, in order. `undefined` means no header was sent.
- `hold`: lets a test keep a `GET` unanswered. `arrived` settles when the request reaches the server, and the response goes out when `release` settles.
- `handlers`: the MSW stubs, registered with `server.use` in `beforeEach`.
  - `GET /products/p1` returns the current `ETag`.
  - `PATCH /products/p1` returns a 412 problem (`PRECONDITION_FAILED`) if `If-Match` is present and stale. Otherwise it bumps the version by 100 and returns the new `ETag`.
  - `POST /products/p1/restore` bumps the version and returns no tag.
- `loadHttp()`: calls `vi.resetModules()`, stubs the env, imports `@/infrastructure/http` fresh, then runs `installInterceptors()`. Each case gets a new instance and an empty tag memory.
- `startHeldRead(orvalMutator)`: signs in person `A` through `useSessionStore().setViewer`, sends a held `GET`, and returns `{ read, arrived, release }`.
- Describe `conditional writes over the wire`:
  - A read's tag is sent as `If-Match` on the next write.
  - A second edit chains on the first write's answered tag (`100`, then `200`).
  - A write with no prior read sends no `If-Match`.
  - A write after the record moved rejects with `{ status: 412, errors: [{ code: 'PRECONDITION_FAILED' }] }`.
  - An action that answers no tag makes the client forget the stored tag, so the next `PATCH` goes unconditional.
- Describe `a tag answered after the person changed`:
  - If the viewer switches from `A` to `B` before the held read is answered, the tag is not kept, and B's `PATCH` has no `If-Match`.
  - If the same person is still signed in, the tag is kept and sent.

## Relationships
- `tests/support/unit/msw-server.ts`: supplies the shared MSW `server` that the handlers are added to.
- `tests/support/unit/install-interceptors.ts`: `installInterceptors()` is awaited after each fresh import of the http module, so the interceptors are registered on that instance.
- `tests/support/unit/fixtures.ts`: `aProblem(412, [...])` builds the error body for the refused write.

## Notes
- The http module builds its instance, interceptors and tag memory at import time, so every test has to go through `loadHttp()`. A static import would share state between tests.
- The whole file is written as Promise chains, with no `async`/`await`.
- Server state (`serverVersion`, `patchIfMatch`, `hold`) is reset in `beforeEach`, and a fresh Pinia is set as active.
