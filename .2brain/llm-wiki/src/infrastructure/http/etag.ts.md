---
source: src/infrastructure/http/etag.ts
source_sha256: 72c1fc22f640f45042ec7cd01fe58b88f6cfc49d544932536b8b7ff422c89db1
context_sha256: a68cde1f1597bea3eb1c612db1b0bff9627b7ecf6035c512288c6347fbff45b4
generated_at: 2026-12-14T08:08:52.944782+00:00
model: claude-code:claude-sonnet-5-5
---

# src/infrastructure/http/etag.ts

## Purpose
Client-side optimistic concurrency for the shared axios instance. It remembers the `ETag` that a GET, PATCH, or versioned action returned for a resource, and sends it back as `If-Match` on the next PUT/PATCH of that resource. The server answers 412 if someone else changed the record in between, and a form turns that into "reload". DELETE deliberately carries no `If-Match`.

## Key elements
- `tags` (private): module-level `Map<string, string>` from resource pathname (e.g. `/notes/abc`) to its last-seen tag. It is plain module state rather than a Pinia store, so it survives route changes.
- `knownEtag(url)`: returns the held tag for a resource, or `undefined`.
- `forgetEtag(url)`: drops one resource's tag so the next write is unconditional. It is meant for writes that deliberately carry no fence, such as bulk import.
- `clearEtags()`: drops all tags. Used on sign-out and in specs.
- `onEtagRequest(config)`: request interceptor. For PUT/PATCH it sets `If-Match` from the held tag, unless the caller already set `If-Match` or no tag is known.
- `onEtagResponse(response)`: response interceptor. It returns the response unchanged and does two things:
  - **Drops stale tags:** any non-GET response drops every held tag whose key is the request path or a parent of it, via the private `isUnder`.
  - **Stores new tags:** GET and PATCH responses that carry an `ETag` store it under the request path.
  - **POST exception:** a POST response with both an `ETag` and a `Content-Location` naming a record already held stores the new tag under that record's path (cancel, override-status, activate).
- `TAGGING_METHODS` (`get`, `patch`) and `CONDITIONAL_METHODS` (`put`, `patch`): private method sets that drive the two interceptors.

## Relationships
- `url.ts`: `toPathname` normalizes every URL, including `Content-Location` values, into the map key. This is the file's only import.
- `install.ts`: not imported here, so this file has no direct dependency on it. It is a graph neighbor, and is presumably where the interceptors get attached to the axios instance.

## Notes
- A PUT response carries no tag (RFC 9110 §9.3.4), so a successful PUT drops the held tag. The next conditional write then goes out unconditionally unless the resource is read again first.
- Any successful non-GET write also drops tags for the resource and its parents, so a PATCH first drops the tag and then stores the fresh one if the response carries one.
- For the POST case, "held" is checked before the drop step, meaning it reflects what was held when the action was sent.
- A resource never read through this module goes out with no `If-Match`, which is the API's default behavior.
- The module only observes responses and never unwraps or modifies them.
