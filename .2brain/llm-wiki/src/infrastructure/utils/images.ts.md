---
source: src/infrastructure/utils/images.ts
generated_at: 2026-12-14T10:02:14.545134+00:00
model: claude-code:claude-sonnet-5-5
---

# src/infrastructure/utils/images.ts

## Purpose
Turns the image paths the API stores (`imageUrl`, `thumbnailUrl`) into URLs a browser can fetch, and supplies a bundled placeholder for records with no image. The two helpers answer the same question, "what goes in `<img src>`?", from two sides.

## Key elements
- `resolveImageUrl(source?: string | null): string | undefined`
  - Returns `undefined` for empty input. This tells the caller to show the placeholder.
  - Returns self-contained sources unchanged: absolute URLs (`https:`), scheme-relative (`//cdn…`), and `blob:`/`data:` URLs from upload previews.
  - Otherwise treats the value as a path on the API host and prefixes it with the axios instance's `baseURL`. It trims trailing slashes from the prefix and leading slashes from the path, so exactly one `/` joins them.
  - If `baseURL` is empty, it returns the path with a leading `/` ensured.
- `placeholderImageUrl(): string`
  - Returns the constant URL `/images/no-image-placeholder.svg`, which serves the bundled same-origin vector asset `public/images/no-image-placeholder.svg`.
- `isSelfContained` (private)
  - A regex check for a URL scheme or a leading `//`.

## Relationships
- No graph neighbors are listed for this file. It uses an axios `instance` imported from the HTTP client module and reads its `baseURL` default at call time.

## Notes
- Without this rewrite, a server-relative path like `/images/<hash>.png` resolves against the frontend's origin. When `VITE_API_URL` points to another host and there is no dev proxy, that gives broken images.
- The prefix comes from the axios instance rather than `import.meta.env`, so it follows runtime overrides such as the e2e shard runner's `__APP_CONFIG`.
- The empty-prefix branch exists because joining onto an empty prefix would produce a leading `//`, which browsers read as a scheme-relative host.
- `resolveImageUrl` does not care which field the value came from.
- The placeholder is a bundled asset rather than a third-party fetch, and it is defined in one function so it can be changed in one place.
