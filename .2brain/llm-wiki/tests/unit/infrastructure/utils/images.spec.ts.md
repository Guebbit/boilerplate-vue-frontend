---
source: tests/unit/infrastructure/utils/images.spec.ts
source_sha256: 15cffa7dd398dcc548d8f4479302dcddc21e2b394ec176acf3b034354aa5eb29
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-14T12:24:49.535547+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/infrastructure/utils/images.spec.ts

## Purpose
Unit tests for `src/infrastructure/utils/images.ts`, which decides what goes in an image `src`. The tests mainly guard `resolveImageUrl`. The API returns server-relative paths like `/images/<hash>.png`. Those render nothing when the API is on a different origin, and neither the e2e suite nor `src`-attribute assertions caught it. The tests therefore check that the API origin is prefixed, and that URLs which are already fetchable are left alone.

## Key elements
- **`originalBaseUrl` / `beforeEach` / `afterEach`**: save the axios instance's default base URL, set it to `https://api.example.test` for each case, and restore it afterwards.
- **`resolveImageUrl` tests**:
  - Prefixes a returned path with the API origin.
  - Joins with exactly one slash. This holds with or without a trailing slash on the base and with or without a leading slash on the path. A leading `//` would be read by a browser as a host.
  - Returns `http://`, `https://`, `//`, `data:` and `blob:` sources unchanged.
  - Returns `undefined` for `undefined`, `null` and `''`. That value is what selects the placeholder.
  - With an empty base URL (same-origin deployment), returns a rooted path, including for a path with no leading slash.
- **`placeholderImageUrl` test**: returns the same-origin bundled placeholder asset path.

## Relationships
- Imports `resolveImageUrl` and `placeholderImageUrl` from `@/infrastructure/utils/images`, the module under test.
- Imports `instance` from `@/infrastructure/http/client` and sets its default base URL directly. This is where `resolveImageUrl` reads the base URL.

## Notes
- The base URL is set on the axios instance rather than stubbed through env. The function reads it from there, which includes the e2e runner's runtime override that a build-time env read can't see.
- `thumbnailUrl` goes through `resolveImageUrl` as well, because the backend gives it a server-relative path like `imageUrl`. The file's header says this is why there is no separate `thumbnailImageUrl` function to test.
