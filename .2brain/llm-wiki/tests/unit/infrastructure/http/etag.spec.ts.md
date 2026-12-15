---
source: tests/unit/infrastructure/http/etag.spec.ts
generated_at: 2026-12-14T12:18:42.259509+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/infrastructure/http/etag.spec.ts

## Purpose
Vitest unit tests for the `etag.ts` module under `src/infrastructure/http/`, imported as `@/infrastructure/http/etag.ts`. That module is the client half of conditional writes. It remembers the `ETag` that a read or write returned, sends it back as `If-Match` on later writes to the same resource, and forgets it when a response without a tag makes it stale. The tests guard against two failures: a write that omits the guard (lost update) and a write that sends a tag certain to be refused (an unwanted 412).

## Key elements
- `answered(method, url, etag?, location?)`: builds a stubbed `AxiosResponse` with `config.method`/`config.url` and optional `etag` and `content-location` headers.
- `outgoing(method, url, headers?)`: builds a stubbed `InternalAxiosRequestConfig` with real `AxiosHeaders`, so `has`/`set`/`get` behave as in production.
- `ifMatchOf(config)`: reads the `If-Match` header from a request config.
- `beforeEach(clearEtags)`: resets the tag store before each test.
- Tested exports: `forgetEtag`, `knownEtag`, `onEtagResponse`, `onEtagRequest`, `clearEtags`.

Behaviors covered, by group:
- **`forgetEtag`**: drops one resource's tag and leaves the others.
- **`onEtagResponse`**:
  - Stores a tag keyed by the resource path with the query stripped.
  - A PATCH response replaces the stored tag.
  - Returns the same response object untouched.
  - Ignores a read with no tag.
  - A tagless action (POST), or a DELETE, on a held resource drops that resource's tag. Matching is by path prefix at a segment boundary, so `/orders/o10` survives an action on `/orders/o1/...`.
  - An action response's tag is ignored unless `Content-Location` names a record already held. In that case the new tag is kept. An absolute `Content-Location` is read by its path.
  - An action that returns a `Content-Location` but no tag drops the held tag.
  - A PUT or DELETE never takes a tag from `Content-Location`, and the held tag is dropped.
- **Tagless writes that move a held record** (`it.each`: address PUTs, payment, notes, secret DELETE, account sub-action): each drops the tag. The next PATCH then goes out without `If-Match`, and a fresh GET restores it.
- **`onEtagRequest`**:
  - Sends the known tag as `If-Match` on `put`/`patch`, case-insensitive.
  - Sends nothing on DELETE, GET, or POST.
  - Sends nothing for an unknown resource.
  - Keeps an `If-Match` the caller already set.
  - Matches an absolute request URL by its path.
- **`clearEtags`**: empties the store, so the next person on the same browser inherits no tags.

## Relationships
- Uses `asStub` from `tests/support/stub.ts` to cast partial objects to `AxiosResponse` and `InternalAxiosRequestConfig`.
- Exercises the `etag.ts` module under test, which is not a graph neighbor of this file.
- Uses `axios` only for the `AxiosHeaders` class and the types.

## Notes
- The tag store is module-global state, so the `clearEtags` reset in `beforeEach` is what keeps tests independent.
- The tagless-write group's comment says the store re-reads the record after such a write, and that a plain GET then supplies the new tag.
