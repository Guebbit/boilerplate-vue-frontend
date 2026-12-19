---
source: src/infrastructure/utils/images.ts
generated_at: 2026-12-19T04:31:37.343515+00:00
model: claude-code:claude-sonnet-5-5
---

# src/infrastructure/utils/images.ts

## Purpose
Turns the image paths the API stores (`imageUrl`, `thumbnailUrl`) into URLs a browser can fetch, and supplies a bundled placeholder for records with no image. The API returns paths relative to the API host (e.g. `/images/<hash>.png`). If these go straight into `<img src>`, the browser resolves them against the frontend's origin and the image 404s when the API runs on a different host.

## Key elements
- **`resolveImageUrl(source?: string | null): string | undefined`**: returns an absolute URL for `<img src>`.
  - It returns `undefined` for empty or missing input. That tells the caller to show the placeholder.
  - It returns the input unchanged if it is already self-contained: it has a scheme (`https:`, `blob:`, `data:`) or is scheme-relative (`//cdn…`). This check is the private `isSelfContained` regex.
  - Otherwise it joins the path onto the axios instance's `defaults.baseURL`. It strips trailing slashes from the base and leading slashes from the path.
  - If there is no base URL, it returns the path with a leading `/` ensured. This avoids a `//` prefix, which browsers read as a scheme-relative host.
- **`placeholderImageUrl(): string`**: returns the constant `/images/no-image-placeholder.svg`. This URL is served from the bundled asset `public/images/no-image-placeholder.svg`, so it needs no network fetch, and it scales to whatever box `LazyImage` reserves. Having one function means the stand-in can be changed in one place.

## Relationships
- No graph neighbors are listed for this file. In the code, it imports the shared axios `instance` from the HTTP client module and reads only its `defaults.baseURL`.
- The file's docs mention `LazyImage` as the consumer of the placeholder's sizing, and "six templates" that use the placeholder.

## Notes
- The API origin comes from the axios instance, not `import.meta.env`. It therefore follows the client's runtime configuration, including the e2e shard runner's `__APP_CONFIG` override, which a build-time env read cannot see.
- `resolveImageUrl` ignores which field the path came from. It works for both `imageUrl` and `thumbnailUrl`.
- `baseURL` is read on every call, not cached.
