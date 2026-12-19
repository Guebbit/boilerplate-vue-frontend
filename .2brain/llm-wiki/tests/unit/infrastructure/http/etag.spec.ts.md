---
source: tests/unit/infrastructure/http/etag.spec.ts
generated_at: 2026-12-19T04:40:40.070190+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/infrastructure/http/etag.spec.ts

## Purpose
Vitest unit spec for the `etag.ts` module under `infrastructure/http` (imported as `@/infrastructure/http/etag.ts`), the client half of conditional writes. It checks that the module remembers the `ETag` from reads and writes, sends it back as `If-Match` on later writes of the same resource, and forgets it when a response makes it stale. The module's own doc comment names the two failures this guards against: a lost update (no guard sent) and a spurious 412 (a tag certain to be refused).

## Key elements
- **`answered(method, url, etag?, location?)`**: builds a stubbed `AxiosResponse` with `config.method`/`config.url` and optional `etag` and `content-location` headers.
- **`outgoing(method, url, headers?)`**: builds a stubbed `InternalAxiosRequestConfig` with real `AxiosHeaders`, so `has`/`set` behave as in production.
- **`ifMatchOf(config)`**: reads the `If-Match` header from a request config.
- **`beforeEach(clearEtags)`**: resets the tag store before every test.
- **`describe('forgetEtag')`**: drops only the named resource's tag.
- **`describe('onEtagResponse')`**: the response-interceptor rules:
  - Tags are stored by path with the query stripped.
  - A PATCH's new tag replaces the old one.
  - The response is returned untouched (same object).
  - A tagless read is ignored.
  - A tagless action response (e.g. POST `/orders/o1/cancel`) forgets the parent record, matching by path segment, so `/orders/o10` is kept.
  - A DELETE forgets the resource.
  - An action response that carries a tag but names no record is not stored.
  - An action response whose `Content-Location` names a held record (relative or absolute URL) updates that record's tag.
  - A `Content-Location` naming a record not held is ignored.
  - An action response with `Content-Location` but no tag drops the held tag.
  - PUT and DELETE responses never take a tag from `Content-Location`. The held tag is dropped instead.
- **Table test `it.each` for tagless writes**: covers address PUTs, payments, order notes, a withdrawn note, a webhook secret DELETE and an account sub-action. Each drops the held tag, so the next PATCH has no `If-Match`. After a fresh GET, the next PATCH carries the new tag.
- **`describe('onEtagRequest')`**:
  - `put`, `patch` and `PATCH` get the known tag as `If-Match`.
  - DELETE, GET and POST get nothing.
  - A never-read resource gets nothing.
  - A caller-set `If-Match` is kept.
  - An absolute request URL is matched by its path.
- **`describe('clearEtags')`**: drops every held tag, so the next person on the browser inherits none.

## Relationships
- Imports `asStub` from `tests/support/stub.ts` to build the partial `AxiosResponse` and `InternalAxiosRequestConfig` objects.
- Tests the exports `clearEtags`, `forgetEtag`, `knownEtag`, `onEtagRequest` and `onEtagResponse` from the module under test, `etag.ts`.
- Uses `AxiosHeaders` from `axios` directly.

## Notes
- The tag store is module-level state, so the `beforeEach(clearEtags)` reset is what keeps the tests independent.
- A comment in the spec says the store re-reads a record after a tagless write, and the plain GET then hands back the new tag.
