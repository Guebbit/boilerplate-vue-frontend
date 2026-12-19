---
source: tests/unit/infrastructure/http/etag.spec.ts
generated_at: 2026-12-19T06:37:37.493920+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/infrastructure/http/etag.spec.ts

## Purpose
Vitest unit tests for the `etag.ts` module under `infrastructure/http`, the client half of conditional writes. The module remembers the `ETag` that a read or write answered with, sends it back as `If-Match` on the next write of that resource, and forgets it when a tagless answer has made it stale. The tests guard against two failures: a write that never carries the guard (lost update), and a write that carries a tag certain to be refused (a spurious 412).

## Key elements
- `answered(method, url, etag?, location?)`: builds a stubbed `AxiosResponse` with `config.method`/`config.url` and optional `etag` and `content-location` headers.
- `outgoing(method, url, headers?)`: builds a stubbed `InternalAxiosRequestConfig` with real `AxiosHeaders`, so `has`/`set` behave as in production.
- `ifMatchOf(config)`: reads the `If-Match` header from a request config.
- `beforeEach(clearEtags)`: resets the tag store before every test.
- Suites, covering these exports of `etag.ts`:
  - `forgetEtag` drops a single resource's tag and leaves the others.
  - `onEtagResponse` covers the response-interceptor rules (below).
  - A parameterized `it.each` suite covers writes that move a held record and answer without a tag.
  - `onEtagRequest` covers `If-Match` injection.
  - `clearEtags` drops every held tag.

### Behaviors asserted
- **`onEtagResponse`**
  - Stores tags by path with the query string stripped.
  - A PATCH answer replaces the old tag.
  - Returns the same response object unchanged.
  - A read with no tag is ignored.
  - A tagless action (e.g. `POST /orders/o1/cancel`) or a DELETE forgets the resource.
  - Forgetting matches by path segment: `/orders/o1/cancel` does not forget `/orders/o10`.
  - An action answer that names no record does not store its tag.
  - An action answer with `Content-Location` naming a held record stores the new tag.
  - `Content-Location` may be an absolute URL; only its path is used.
  - `Content-Location` naming a record not held is ignored.
  - An action answering `Content-Location` but no tag drops the held tag.
  - A PUT or DELETE never takes a tag from `Content-Location`. It drops the tag instead.
- **Tagless writes** (address PUTs, payments, notes, secret DELETE, account sub-action) drop the held tag. The next PATCH then goes out without `If-Match`, until a fresh GET restores a tag.
- **`onEtagRequest`**
  - Sends the known tag as `If-Match` on put/patch, case-insensitively.
  - Sends nothing on DELETE, GET or POST.
  - Sends nothing for a resource never read.
  - Keeps a caller-set `If-Match`.
  - Matches absolute request URLs by path.

## Relationships
- Imports `asStub` from `tests/support/stub.ts` to cast partial objects to `AxiosResponse` and `InternalAxiosRequestConfig`.
- Exercises `knownEtag`, `forgetEtag`, `clearEtags`, `onEtagRequest` and `onEtagResponse` from the `etag.ts` module under test (imported through the `@/infrastructure/http/etag.ts` alias).
- Uses `AxiosHeaders` from axios for request headers.

## Notes
- Tests call the interceptor functions directly, with no HTTP client or network.
- The it.each suite comment says the store re-reads the record after such writes, so a plain GET hands back the new tag.
- `clearEtags` is tested on its own because a held tag must not carry over to the next person on the same browser.
