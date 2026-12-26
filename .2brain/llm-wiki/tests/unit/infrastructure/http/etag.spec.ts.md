---
source: tests/unit/infrastructure/http/etag.spec.ts
source_sha256: 324c0d63e5d5eddae47d296fb7d3e2f3008b473893d332de4c8b71618b13c2f0
context_sha256: 159984057f9844fca37dbd6aaf7afaabc64d951a6c022b5635045f60decf94c8
generated_at: 2026-12-24T23:54:03.433056+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/infrastructure/http/etag.spec.ts

## Purpose
Vitest unit tests for the `etag.ts` module under `src/infrastructure/http/`, the client side of conditional writes. The module remembers the `ETag` from reads and writes, sends it back as `If-Match` on the next write of that resource, and forgets it when a response without a tag makes it stale. The tests guard against two failures: a write that goes out without the guard (lost update) and a write that carries a tag the server will refuse (a spurious 412).

## Key elements
- **`answered(method, url, etag?, location?)`**: builds a stubbed `AxiosResponse` with `config.method`, `config.url`, and optional `etag` and `content-location` headers.
- **`outgoing(method, url, headers?)`**: builds a stubbed `InternalAxiosRequestConfig` that uses real `AxiosHeaders`, so `has`/`set` behave as in production.
- **`ifMatchOf(config)`**: reads the `If-Match` header from a request config.
- **`beforeEach(clearEtags)`**: resets the tag store before every test.
- **`forgetEtag` tests**: drop one resource's tag and leave the others.
- **`onEtagResponse` tests**:
  - Tags are stored by path with the query stripped.
  - A PATCH response's new tag replaces the old one.
  - The response is returned unchanged.
  - A read with no tag is ignored.
  - A tagless action (POST) or a DELETE drops the held tag.
  - Only the exact resource is dropped. `/orders/o1/cancel` does not affect `/orders/o10`.
  - An action response that names no record never supplies a tag.
  - An action response's `Content-Location` (relative or absolute URL) refreshes the tag, but only for a record already held.
  - A PUT or DELETE that names a held record via `Content-Location` takes no tag and drops the held one.
- **`it.each` table, "a write that moves a held record and answers without a tag"**: covers address PUTs, payments, order notes, a withdrawn note, a webhook secret DELETE, and an account sub-action. Each drops the held tag, so a following PATCH carries no `If-Match`. After a fresh GET, the next PATCH carries the new tag.
- **`onEtagRequest` tests**:
  - PUT and PATCH, in any case, get the known tag as `If-Match`.
  - DELETE, GET, and POST get none.
  - A resource that was never read gets none.
  - A caller-set `If-Match` is kept.
  - An absolute request URL is matched by its path.
- **`clearEtags` test**: drops every held tag.

## Relationships
- Imports `asStub` from `tests/support/stub.ts` to build partial `AxiosResponse` and `InternalAxiosRequestConfig` objects without full axios types.
- Exercises `clearEtags`, `forgetEtag`, `knownEtag`, `onEtagRequest`, and `onEtagResponse` from `src/infrastructure/http/etag.ts` (imported through the `@/` alias). The last two are axios interceptor handlers.

## Notes
- Tag state is module-level and shared between tests, so the `beforeEach(clearEtags)` reset is required for isolation.
- Responses are fed in directly through `onEtagResponse` and `onEtagRequest`. There is no real axios instance or network.
- Only PUT and PATCH carry `If-Match`. A DELETE is deliberately unconditional.
- The table's comment says the store re-reads the record after such a write, and the plain GET hands the new tag back.
