---
source: tests/unit/infrastructure/http/etag.spec.ts
generated_at: 2026-12-14T09:03:37.117967+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/infrastructure/http/etag.spec.ts

## Purpose
Vitest unit tests for `src/infrastructure/http/etag.ts` (imported as `@/infrastructure/http/etag.ts`), the client half of conditional writes. The module remembers the `ETag` that reads and writes answer with, sends it back as `If-Match` on the next write of that resource, and forgets it when a tagless answer has made it stale. The spec guards against writes that lose the guard (lost update) and writes that carry a tag certain to be refused (a spurious 412).

## Key elements
- `answered(method, url, etag?, location?)` – builds a stubbed `AxiosResponse` with `config.method/url` and optional `etag` / `content-location` headers.
- `outgoing(method, url, headers?)` – builds a stubbed `InternalAxiosRequestConfig` using real `AxiosHeaders`, so `has`/`set` behave as in production.
- `ifMatchOf(config)` – reads the `If-Match` header from a request config.
- `beforeEach(clearEtags)` – resets the tag store between tests.
- `describe('forgetEtag')` – drops only one resource's tag.
- `describe('onEtagResponse')` – the response-side rules:
  - Reads and PATCHes store or replace the tag, keyed by path without the query string.
  - The response is returned unchanged.
  - A tagless read is ignored.
  - A tagless action (POST) or a DELETE drops the held tag for the resource it targets. A sibling whose id merely shares a prefix (`o10` vs `o1`) is kept.
  - An action answer that names no record never stores a tag.
  - A POST action stores the new tag only if its `Content-Location` (a path or an absolute URL, read by path) names a record already held. If the record is not held, the tag is ignored. If the answer has a `Content-Location` but no tag, the held tag is dropped.
  - A PUT or DELETE never takes a tag from `Content-Location`. It drops the held tag instead.
- `describe('a write that moves a held record…')` – a table-driven `it.each` over address PUTs, payments, notes, secret DELETEs and account sub-actions. In each case the tag is dropped, the next PATCH goes out with no `If-Match`, and after a fresh GET the new tag is sent.
- `describe('onEtagRequest')`:
  - `If-Match` is attached on put and patch (case-insensitive).
  - It is not attached on DELETE, GET or POST, or for a resource never read.
  - A caller-set `If-Match` is preserved.
  - An absolute request URL is matched by its path.
- `describe('clearEtags')` – empties the whole store so the next user on the browser inherits no tags.

## Relationships
- Imports `asStub` from `tests/support/stub.ts` to cast partial objects to `AxiosResponse` / `InternalAxiosRequestConfig`.
- Exercises `clearEtags`, `forgetEtag`, `knownEtag`, `onEtagRequest` and `onEtagResponse` from `src/infrastructure/http/etag.ts`, which are the axios request and response interceptor handlers. That module is not a graph neighbor of this page.

## Notes
- Tests call the interceptor functions directly with stubs, not through a real axios instance.
- The `it.each` block's comment says the store re-reads the record after such writes, and a plain GET hands back the new tag.
