---
source: src/infrastructure/utils/images.ts
source_sha256: b8c200e71a7ce3aa419895cd71891f775e82252f41b048a127f0fd4b9bb1998c
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-24T23:19:36.114628+00:00
model: claude-code:claude-sonnet-5-5
---

# src/infrastructure/utils/images.ts

## Purpose
Turns the image paths the API stores (`imageUrl` / `thumbnailUrl`) into URLs a browser can fetch, and supplies a bundled placeholder for records with no image. The API returns paths relative to the API host (e.g. `/images/<hash>.png`). Passed straight to `<img src>`, those resolve against the frontend origin and 404 when the API is on a different host.

## Key elements
- **`resolveImageUrl(source?: string | null): string | undefined`**
  - Returns `undefined` for empty or missing input. This tells the caller to show the placeholder.
  - Returns the input unchanged if it is already self-contained: any `scheme:` URL (`https:`, `blob:`, `data:`), or a scheme-relative `//host` URL.
  - Otherwise it treats the input as an API-host path and prefixes the axios instance's `defaults.baseURL`. It trims trailing slashes from the base and leading slashes from the path, so exactly one `/` joins them.
  - If `baseURL` is empty (deployed behind a single origin), it returns the path with a single leading `/` ensured.
- **`placeholderImageUrl(): string`** returns the constant same-origin path `/images/no-image-placeholder.svg`. This is served from the bundled asset `public/images/no-image-placeholder.svg`, so it needs no network fetch and scales to whatever box `LazyImage` reserves. Having one function means the placeholder can be changed in one place.
- `isSelfContained` is an internal regex helper and is not exported.

## Relationships
- The file has no graph neighbors. It imports the axios `instance` from `@/infrastructure/http/client.ts` and reads only its `defaults.baseURL`, but that module is not a listed neighbor.
- The comments say the helpers are used for `<img src>` and mention `LazyImage` and "six templates", but this file does not import them.

## Notes
- The base URL is read from the axios instance at call time rather than from `import.meta.env`. It therefore follows runtime overrides such as the e2e shard runner's `__APP_CONFIG`.
- `resolveImageUrl` does not care which field the path came from, so it works for both `imageUrl` and `thumbnailUrl`.
- Handling the empty-base case separately avoids producing a leading `//`, which a browser would read as a scheme-relative host.
- The two functions are meant to be used together: when `resolveImageUrl` returns `undefined`, the caller falls back to `placeholderImageUrl()`. The file does not do this itself.
