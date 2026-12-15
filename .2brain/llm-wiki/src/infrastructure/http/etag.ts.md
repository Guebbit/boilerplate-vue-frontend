---
source: src/infrastructure/http/etag.ts
source_sha256: 72c1fc22f640f45042ec7cd01fe58b88f6cfc49d544932536b8b7ff422c89db1
context_sha256: a68cde1f1597bea3eb1c612db1b0bff9627b7ecf6035c512288c6347fbff45b4
generated_at: 2026-12-14T09:56:50.192203+00:00
model: claude-code:claude-sonnet-5-5
---

# src/infrastructure/http/etag.ts

## Purpose
Client-side conditional writes. It remembers the `ETag` that a GET, PATCH or action response returned for a resource, and sends it back as `If-Match` on the next PUT/PATCH of that resource. The server answers 412 if someone else changed the record in between. DELETE deliberately carries no `If-Match`. It is a leaf of the http tier, wired onto the shared axios instance so edit forms get it without knowing.

## Key elements
- `tags` (private): module-level `Map` from resource pathname (e.g. `/notes/abc`) to ETag. It is plain module state, not a Pinia store, so it survives route changes.
- `knownEtag(url)`: returns the held tag for a resource, or `undefined`.
- `forgetEtag(url)`: drops one resource's tag so the next write goes out unconditionally, e.g. for a bulk import.
- `clearEtags()`: drops all tags, for sign-out and specs.
- `onEtagRequest(config)`: request interceptor. For PUT/PATCH with a known tag and no caller-supplied `If-Match`, it sets `If-Match`. Otherwise the request is unchanged.
- `onEtagResponse(response)`: response interceptor. It returns the response untouched and updates `tags` as a side effect (see Notes).
- `TAGGING_METHODS` (`get`, `patch`) and `CONDITIONAL_METHODS` (`put`, `patch`): private sets that decide which methods store tags and which send `If-Match`.
- `isUnder(path, key)`: private helper that is true when `path` equals `key` or is nested under it.

## Relationships
- `url.ts`: supplies `toPathname`, which normalizes every URL into a map key. This file's only app import.
- `install.ts`: not imported here. The file's header says the interceptors are wired onto the shared axios instance elsewhere in the http tier, and `install.ts` is a neighbor in the dependency graph, but the file does not state how it relates.

## Notes
- A non-GET response first deletes every held tag whose key is the response's path or a prefix of it. The next edit is then unconditional rather than sent with a tag that would be refused.
- After that drop, GET and PATCH responses that carry an `ETag` store it under the request path. A PUT response returns no tag, so its held tag stays dropped and the next conditional write must re-read first.
- Exception: a POST response with both an `ETag` and a `Content-Location` naming a record already held (cancel, override-status, activate) stores the new tag under that record. "Held" is checked before the drop.
- A resource never read through this layer is written unconditionally, which is the API's default.
