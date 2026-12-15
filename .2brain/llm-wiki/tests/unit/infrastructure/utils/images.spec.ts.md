---
source: tests/unit/infrastructure/utils/images.spec.ts
source_sha256: 15cffa7dd398dcc548d8f4479302dcddc21e2b394ec176acf3b034354aa5eb29
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-15T05:35:49.050465+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/infrastructure/utils/images.spec.ts

## Purpose
Vitest unit tests for `src/infrastructure/utils/images.ts`. They guard `resolveImageUrl`, which turns server-relative image paths from the API (e.g. `/images/<hash>.png`) into URLs that load when the API is on a different origin. The earlier behavior used the raw path as `src`. That rendered nothing cross-origin, and neither the e2e suite nor `src`-attribute assertions caught it, because they check a string and not that bytes arrived.

## Key elements
- `originalBaseUrl` — captures the axios instance's default `baseURL` so it can be restored after each test.
- `beforeEach` / `afterEach` — set `baseURL` to `https://api.example.test` for each test and then restore the original.
- `describe('resolveImageUrl')` cases:
  - Prefixes an API-returned path with the API origin.
  - Joins with exactly one slash, whether or not the base ends in `/` or the path starts with one. A leading `//` would be read by a browser as a host.
  - Leaves already-fetchable values unchanged: `https://`, `http://`, protocol-relative `//`, `data:` and `blob:` URLs.
  - Returns `undefined` for `undefined`, `null` and `''`. This is what selects the placeholder.
  - With an empty `baseURL` (same-origin), returns a rooted path for inputs with or without a leading slash.
- `describe('placeholderImageUrl')` — returns the bundled same-origin placeholder asset path.

## Relationships
- Imports `resolveImageUrl` and `placeholderImageUrl` from `@/infrastructure/utils/images`, which are the code under test.
- Imports `instance` (the axios instance) from `@/infrastructure/http/client` and sets its `baseURL` directly, because that is where `resolveImageUrl` reads the base URL.

## Notes
- `baseURL` is set on the axios instance and not through a stubbed env. This also covers the e2e runner's runtime override, which a build-time env read can't see.
- `thumbnailUrl` goes through `resolveImageUrl` too, because the backend gives it a server-relative path like `imageUrl`. This is why there is no separate thumbnail helper to test.
