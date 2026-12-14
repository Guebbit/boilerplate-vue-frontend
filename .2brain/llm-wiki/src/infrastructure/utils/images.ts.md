---
source: src/infrastructure/utils/images.ts
generated_at: 2026-12-14T08:14:06.970727+00:00
model: claude-code:claude-sonnet-5-5
---

# src/infrastructure/utils/images.ts

## Purpose
Answers one question for `<img src>`: given a record's `imageUrl` or `thumbnailUrl`, what URL should the browser fetch? It turns API-relative paths into absolute URLs, and it supplies a bundled placeholder when a record has no image.

## Key elements
- `resolveImageUrl(source?)` returns a fetchable URL, or `undefined` when `source` is empty or null. Callers treat `undefined` as the signal to show the placeholder.
  - Self-contained sources are returned unchanged. These are absolute URLs (`https:`), scheme-relative URLs (`//cdn…`), and `blob:` or `data:` URLs from upload previews.
  - Any other source is treated as a path on the API host. It is joined onto the axios instance's base URL, with trailing slashes trimmed from the base and leading slashes trimmed from the path.
  - If no base URL is set, the path is returned with a single leading `/` (added if missing).
- `placeholderImageUrl()` returns the constant `/images/no-image-placeholder.svg`. This is served from the bundled asset `public/images/no-image-placeholder.svg`.
- `isSelfContained` is a private helper. It matches a scheme (`[a-z][\d+.a-z-]*:`) or `//` at the start of the string.

## Relationships
- No graph neighbors are listed for this file.
- It imports the shared axios `instance` from the HTTP client module and reads only its base URL setting.

## Notes
- **Why the rewrite exists:** the API returns paths such as `/images/<hash>.png`, which are relative to the API host. Passed to `<img src>` as-is, they resolve against the frontend origin. When `VITE_API_URL` points at a different host and there is no dev proxy, the images 404.
- **Why the prefix comes from axios:** reading it from the client rather than `import.meta.env` means it follows the e2e shard runner's runtime `__APP_CONFIG` override, which a build-time env read cannot see.
- **Why the empty-prefix branch exists:** joining a path onto an empty base would produce a leading `//`, which browsers read as a scheme-relative host.
- **Placeholder choice:** it is a local SVG, not a third-party fetch, so it adds no network dependency and scales to the box `LazyImage` reserves. Keeping it in one function means a change to the stand-in image happens in one place.
- `placeholderImageUrl` is not passed through `resolveImageUrl`. It is a same-origin path and is returned as written.
