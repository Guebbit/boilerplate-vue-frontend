---
source: src/infrastructure/utils/images.ts
generated_at: 2026-12-15T05:20:05.392724+00:00
model: claude-code:claude-sonnet-5-5
---

# src/infrastructure/utils/images.ts

## Purpose
Turns the image paths the API stores into URLs a browser can fetch, and supplies a bundled stand-in for records with no image. The API returns server-relative paths such as `/images/<hash>.png`. Passed to `<img src>` unchanged, these resolve against the frontend's origin, so images 404 whenever `VITE_API_URL` points at a different host and there is no dev proxy.

## Key elements
- **`resolveImageUrl(source?: string | null): string | undefined`**
  - Returns `undefined` for empty input. This tells the caller to show the placeholder.
  - Returns self-contained sources unchanged.
  - Self-contained means an absolute URL such as `https:`, a scheme-relative `//host`, or `blob:`/`data:` upload previews.
  - Otherwise it prefixes the path with the API origin, with trailing slashes trimmed from the origin and leading slashes trimmed from the path.
  - It works for any field (`imageUrl`, `thumbnailUrl`), since it does not check which field the value came from.
- **`placeholderImageUrl(): string`**
  - Returns the constant `/images/no-image-placeholder.svg`, a same-origin URL for the bundled asset `public/images/no-image-placeholder.svg`.
  - It is a single function so the stand-in can be changed in one place.
- **`isSelfContained`** (private)
  - A regex test for a scheme (`[a-z][\d+.a-z-]*:`) or a leading `//`.

## Relationships
- The graph lists no neighbors for this file.
- In the source, it imports `instance` (the axios client) from `@/infrastructure/http/client.ts` and reads `instance.defaults.baseURL` on each call to get the API origin.

## Notes
- The origin comes from the axios instance, not `import.meta.env`. This means it follows runtime overrides such as the e2e shard runner's `__APP_CONFIG`, which a build-time env read cannot see.
- If `baseURL` is empty, because the app is deployed behind one origin, the path is returned as-is with a leading `/` added if missing. This avoids producing a `//` prefix, which browsers read as a scheme-relative host.
- The placeholder is bundled rather than fetched from a third party. This avoids a network dependency and gives tests nothing to intercept. Being a vector, it scales to the box `LazyImage` reserves.
