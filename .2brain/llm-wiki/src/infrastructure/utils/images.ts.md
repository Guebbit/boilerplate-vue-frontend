---
source: src/infrastructure/utils/images.ts
generated_at: 2026-12-19T06:09:41.191637+00:00
model: claude-code:claude-sonnet-5-5
---

# src/infrastructure/utils/images.ts

## Purpose
Turns the image paths an API record stores (`imageUrl`, `thumbnailUrl`) into something `<img src>` can fetch. It also supplies a bundled placeholder for records with no image. The API returns paths relative to the API host. Left unchanged, the browser resolves them against the frontend origin, which gives broken images when `VITE_API_URL` points at another host.

## Key elements
- **`resolveImageUrl(source?: string | null): string | undefined`**: returns the absolute URL for an API-returned image.
  - Returns `undefined` for empty input, which signals the caller to show the placeholder.
  - Returns self-contained sources unchanged: absolute URLs (`https:`), scheme-relative URLs (`//cdn…`), and `blob:`/`data:` URLs.
  - Otherwise joins the path onto the axios instance's `defaults.baseURL`. It strips trailing slashes from the base and leading slashes from the path, so the join has exactly one `/`.
  - If there is no base URL, it returns the path with a leading `/` guaranteed. This avoids producing a `//` that the browser would read as a scheme-relative host.
- **`placeholderImageUrl(): string`**: returns the fixed same-origin path `/images/no-image-placeholder.svg`. It is served from the bundled asset `public/images/no-image-placeholder.svg`, so it needs no network fetch and scales to any box.
- `isSelfContained` (private): a regex test for a scheme prefix (`scheme:`) or a leading `//`. It decides whether `resolveImageUrl` rewrites a source.

## Relationships
- The dependency graph lists no neighbors for this file.
- In the source, it imports the axios `instance` from the HTTP client module and reads only the instance's base URL setting.
- The comments mention `LazyImage` and "six templates" as consumers of the placeholder, but no imports confirm this.

## Notes
- The API prefix comes from the axios instance, not `import.meta.env`. It therefore follows runtime overrides such as the e2e shard runner's `__APP_CONFIG`, which a build-time env read cannot see.
- `resolveImageUrl` does not care which field the path came from.
- The placeholder is a single function, so changing the stand-in image means editing one place.
