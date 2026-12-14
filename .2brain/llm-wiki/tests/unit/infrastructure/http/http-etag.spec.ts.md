---
source: tests/unit/infrastructure/http/http-etag.spec.ts
source_sha256: 6d07b8a035e9927626c19cad04a7dd9481ef27bf159441ef3866bb8fdf5ffd68
context_sha256: 182c8ff9fa52c9ff44b3250baacd68c054a1e1fe4c0a5193b94c2ce2234fcac9
generated_at: 2026-12-14T09:03:52.440024+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/infrastructure/http/http-etag.spec.ts

## Purpose
Integration-style unit tests for conditional writes (ETag / `If-Match`) through the real HTTP interceptor chain. They run against MSW's node interceptor rather than a stubbed adapter, because what matters is what actually arrives at the server and the registration order of interceptors on the shared axios instance. The file's header comment says `etag.spec.ts` covers the same rules on the two interceptors alone.

## Key elements
- `API` / `serverVersion` / `patchIfMatch` / `hold`: test state. `API` is the base URL. `serverVersion` is the version the stub server holds for `/products/p1`, starting at 100. `patchIfMatch` records each PATCH's `If-Match` value (or `undefined`). `hold` is an optional gate that delays a GET's response.
- `tag(version)`: formats a version as a quoted ETag, e.g. `"100"`.
- `handlers`: MSW stubs for `/products/p1`:
  - `GET` returns the current ETag, optionally held back by `hold`.
  - `PATCH` records `If-Match`, answers 412 (`PRECONDITION_FAILED` problem) if the tag is stale, otherwise bumps the version and returns the new ETag.
  - `POST /restore` bumps the version and returns no tag.
- `loadHttp()`: calls `vi.resetModules()`, stubs `VITE_API_URL`, imports `@/infrastructure/http` fresh, then runs `installInterceptors()`. It returns the module, so each test gets an empty tag memory.
- `startHeldRead(orvalMutator)`: sets person A as viewer, sends a GET that the server holds, and returns `{ read, arrived, release }`.
- Test group `conditional writes over the wire`:
  - A read's tag is sent as `If-Match` on the next PATCH.
  - A second PATCH chains on the first PATCH's response tag.
  - A PATCH with no prior read sends no header.
  - A stale tag surfaces to the caller as an error with `status: 412` and `errors: [{ code: 'PRECONDITION_FAILED' }]`.
  - A tagless action response (`restore`) clears the stored tag, so the next PATCH sends no header.
- Test group `a tag answered after the person changed`:
  - If the viewer changes between sending the read and its answer, the tag is not kept, and the next PATCH sends no `If-Match`.
  - If the same viewer is still present, the tag is kept.

## Relationships
- `tests/support/unit/install-interceptors.ts`: `installInterceptors()` is awaited after the http module import, so the interceptors are registered on the freshly loaded instance.
- `tests/support/unit/msw-server.ts`: exports the shared `server`. `beforeEach` mounts this file's `handlers` on it.
- `tests/support/unit/fixtures.ts`: `aProblem(412, [...])` builds the 412 error body.

## Notes
- Modules are reset and re-imported for every test because the axios instance, its interceptors and the tag memory are created at import time.
- Tests are written as promise chains and return the promise, not `async/await`.
- The 412 case moves `serverVersion` to 500 after the read, so the client's stored tag is stale.
- Because `hold` is reset in `beforeEach`, only tests that call `startHeldRead` get a held GET.
- The code under test is `orvalMutator` from `@/infrastructure/http`. The viewer-change tests use the session store's `setViewer`, and each test gets a fresh pinia.
