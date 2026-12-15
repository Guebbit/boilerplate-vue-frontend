---
source: tests/unit/infrastructure/http/etag.spec.ts
generated_at: 2026-12-15T05:32:18.748450+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/infrastructure/http/etag.spec.ts

## Purpose
Vitest unit tests for the `etag.ts` module under `infrastructure/http` (imported as `@/infrastructure/http/etag.ts`), the client side of conditional writes. The module remembers the `ETag` that a read or write returned, sends it back as `If-Match` on the next write to that resource, and forgets it when a response without a tag makes it stale. The tests guard against two failures: a write that omits the guard (lost update), and a write that sends a tag the server will certainly refuse (a spurious 412).

## Key elements
- `answered(method, url, etag?, location?)`: builds a stubbed `AxiosResponse` with `config.method`/`config.url` and optional `etag` and `content-location` headers.
- `outgoing(method, url, headers?)`: builds a stubbed `InternalAxiosRequestConfig` with real `AxiosHeaders`, so `has`/`set`/`get` behave as in production.
- `ifMatchOf(config)`: reads the `If-Match` header from a request config.
- `beforeEach(clearEtags)`: resets the tag store before every test.
- Suites, by function under test:
  - `forgetEtag`: drops one resource's tag and leaves the others.
  - `onEtagResponse`: the response interceptor, covering these cases:
    - Tags are stored by path with the query stripped. A PATCH replaces the old tag.
    - The response is returned untouched.
    - A read with no tag is ignored.
    - A tagless action response (POST) or a DELETE forgets the resource. Matching is by exact path segment, so `o1` does not affect `o10`.
    - An action response with no `Content-Location` is not stored.
    - An action response that names a held record by `Content-Location` stores the new tag. An absolute-URL `Content-Location` is read by its path.
    - A tag is not stored if the named record is not held.
    - A tagless action response with a `Content-Location` drops the held tag.
    - A PUT or DELETE never takes a tag from `Content-Location`.
  - A parameterised `it.each` suite covers writes that move a held record and answer without a tag. They are address PUTs, a payment, order notes, a note DELETE, a webhook secret DELETE and an account sub-action. Each drops the tag, the next PATCH goes out with no `If-Match`, and a fresh GET restores it.
  - `onEtagRequest`: the request interceptor.
    - Sends the known tag as `If-Match` on PUT and PATCH, and the method check ignores case.
    - Sends nothing on DELETE, GET or POST, or for a resource with no known tag.
    - Keeps a caller-set `If-Match`.
    - Matches an absolute request URL by its path.
  - `clearEtags`: drops every held tag, so the next user in the same browser inherits none.

## Relationships
- Imports `asStub` from `tests/support/stub.ts` to cast partial objects to `AxiosResponse` and `InternalAxiosRequestConfig`.
- Exercises the exports `clearEtags`, `forgetEtag`, `knownEtag`, `onEtagRequest` and `onEtagResponse` from the `etag.ts` module under test, which is not among this file's graph neighbors.
- Uses `axios` only for `AxiosHeaders` and its types.

## Notes
- Tag state is module-level, so the `beforeEach(clearEtags)` reset is required for test isolation.
- The parameterised suite's comment says that after a tagless write the store re-reads the record with a GET to get a fresh tag. Until it does, saves are unconditional.
