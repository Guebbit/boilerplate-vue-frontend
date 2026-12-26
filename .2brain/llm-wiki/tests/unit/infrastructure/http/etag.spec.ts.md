---
source: tests/unit/infrastructure/http/etag.spec.ts
source_sha256: 324c0d63e5d5eddae47d296fb7d3e2f3008b473893d332de4c8b71618b13c2f0
context_sha256: 159984057f9844fca37dbd6aaf7afaabc64d951a6c022b5635045f60decf94c8
generated_at: 2026-12-24T23:28:49.241157+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/infrastructure/http/etag.spec.ts

## Purpose
Vitest unit tests for `src/infrastructure/http/etag.ts`, the client half of conditional writes. The module remembers the `ETag` that reads and writes answer with, sends it back as `If-Match` on later writes to the same resource, and forgets it when a tagless answer makes it stale. The tests guard against two failures: a write that lacks the guard (lost update) and a write that carries a tag certain to be refused (a spurious 412).

## Key elements
- `answered(method, url, etag?, location?)` builds a stubbed `AxiosResponse` with `config.method`, `config.url`, and optional `etag` and `content-location` headers.
- `outgoing(method, url, headers?)` builds a stubbed `InternalAxiosRequestConfig` with real `AxiosHeaders`, so `has` and `set` behave as in production.
- `ifMatchOf(config)` reads the `If-Match` header from a request config.
- `beforeEach(clearEtags)` resets the tag store before every test.
- Tested exports:
  - `onEtagResponse` records, replaces or forgets tags.
  - `onEtagRequest` attaches `If-Match`.
  - `knownEtag` reads the store.
  - `forgetEtag` drops one resource's tag.
  - `clearEtags` drops all tags.

Behaviours covered:
- **`onEtagResponse`**
  - Stores a read's tag by resource path, without the query string.
  - A PATCH answer replaces the old tag.
  - Returns the same response object, untouched.
  - Ignores a tagless read.
  - A tagless POST action (`/orders/o1/cancel`) or a DELETE forgets the parent resource. Matching is by path segment, so `o10` is kept when `o1` is forgotten.
  - A tag on an action answer is not stored unless `Content-Location` names a record that is already held. Absolute `Content-Location` URLs are matched by path.
  - An action that answers `Content-Location` but no tag drops the held tag.
  - A PUT or DELETE never takes a tag from `Content-Location`. It drops the held record instead.
  - The `it.each` table covers writes that move a held record and answer without a tag (address PUTs, payments, notes, a withdrawn note, a webhook secret DELETE, an account sub-action). Each drops the tag. A following PATCH then goes out without `If-Match`, and after a fresh GET the new tag is sent.
- **`onEtagRequest`**
  - Sends the known tag as `If-Match` on `put` and `patch`, case-insensitively.
  - Sends nothing on DELETE, GET or POST.
  - Sends nothing for a resource never read.
  - Keeps a caller-set `If-Match`.
  - Matches absolute request URLs by their path.
- **`clearEtags`** drops every held tag, so the next person on the browser inherits none.

## Relationships
- Imports `asStub` from `tests/support/stub.ts` to cast partial objects to `AxiosResponse` and `InternalAxiosRequestConfig`.
- Exercises the module under test (`src/infrastructure/http/etag.ts`, imported as `@/infrastructure/http/etag.ts`) directly. It uses axios only for the `AxiosHeaders` class and the types.

## Notes
- Several tests rely on the convention that after a tagless write the caller (the store) re-reads the record, and a plain GET then hands back the new tag.
- Resource keys are paths, so query strings and the scheme and host of absolute URLs never affect matching.
