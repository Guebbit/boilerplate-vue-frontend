---
source: src/infrastructure/utils/images.ts
source_sha256: b8c200e71a7ce3aa419895cd71891f775e82252f41b048a127f0fd4b9bb1998c
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-24T23:30:55.849869+00:00
model: claude-code:claude-sonnet-5-5
---

# src/infrastructure/utils/images.ts

## Purpose
Turns the image paths an API record stores (`imageUrl` or `thumbnailUrl`) into URLs a browser can fetch. It also supplies a bundled placeholder for records with no image. The API returns paths relative to the API host. If those paths went straight into `<img src>`, the browser would resolve them against the frontend origin and every stored image would 404.

## Key elements
- **`resolveImageUrl(source?)`** returns an absolute or same-origin URL for `<img src>`, or `undefined` if `source` is empty, `null` or `undefined`. `undefined` is the signal for the caller to show the placeholder.
  - Sources that are already self-contained are returned unchanged. These are absolute URLs (`https:`), scheme-relative URLs (`//cdn…`), and `blob:` or `data:` URLs from upload previews.
  - Any other source is treated as an API-host path. It is joined onto the axios instance's `defaults.baseURL`, with trailing slashes on the base and leading slashes on the path trimmed so exactly one `/` separates them.
  - If `baseURL` is empty, the path is returned with a single leading `/` added if missing. This avoids a leading `//`, which a browser would read as a scheme-relative host.
- **`placeholderImageUrl()`** returns the constant `/images/no-image-placeholder.svg`. This is served from the bundled asset `public/images/no-image-placeholder.svg`, so it needs no third-party fetch and scales to whatever box `LazyImage` reserves.
- `isSelfContained` is a private regex helper. It matches a URL scheme or a leading `//`.

## Relationships
- The dependency graph lists no neighbors for this file.
- Its source imports `instance` (the axios client) from `@/infrastructure/http/client.ts` and reads only `instance.defaults.baseURL`.
- The comments mention `LazyImage` as the consumer of the placeholder's sizing, and they say the placeholder was previously written into six templates.

## Notes
- The prefix comes from the axios instance, not from `import.meta.env`. This means it follows runtime overrides such as the e2e shard runner's `__APP_CONFIG`, which a build-time env read cannot see.
- `resolveImageUrl` does not care which field a path came from, so it works for both `imageUrl` and `thumbnailUrl`.
- The base URL is read on every call, not cached at import time.
- The rewrite is a plain string join. It does not use `new URL`.
