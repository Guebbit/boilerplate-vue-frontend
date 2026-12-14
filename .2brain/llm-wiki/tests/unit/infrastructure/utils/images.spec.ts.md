---
source: tests/unit/infrastructure/utils/images.spec.ts
generated_at: 2026-12-14T09:09:23.400542+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/infrastructure/utils/images.spec.ts

## Purpose
Vitest unit tests for `src/infrastructure/utils/images.ts`. They guard the behavior of `resolveImageUrl`, which prefixes server-relative image paths returned by the API with the API origin. Without that prefix, images silently fail to render whenever the API is on a different origin, and neither the e2e suite nor `src`-attribute assertions would catch it.

## Key elements
- **`originalBaseUrl`**: captures the axios instance's default base URL at module load so it can be restored.
- **`beforeEach` / `afterEach`**: set the instance's base URL to `https://api.example.test` for each case, then restore the original.
- **`describe('resolveImageUrl')`** covers:
  - Prefixing a server-relative path with the API origin.
  - Joining with exactly one slash, whether or not the base ends in `/` or the path starts with one. A leading `//` would be read by browsers as a host.
  - Passing through unchanged anything already fetchable: `https:`, `http:`, protocol-relative `//`, `data:` and `blob:` URLs.
  - Returning `undefined` for `undefined`, `null` and `''`, which is what selects the placeholder.
  - Returning a rooted path when the base URL is empty, i.e. app and API share an origin.
- **`describe('placeholderImageUrl')`**: asserts it returns the same-origin bundled asset path `/images/no-image-placeholder.svg`.

## Relationships
- Imports `resolveImageUrl` and `placeholderImageUrl` from `@/infrastructure/utils/images`, the module under test.
- Imports `instance` (the axios instance) from `@/infrastructure/http/client` and writes its base URL directly. This works because `resolveImageUrl` reads the base URL from that instance.

## Notes
- The test sets the base URL on the axios instance rather than stubbing env vars. The function reads it from there, including the e2e runner's runtime override, which a build-time env read cannot see.
- `thumbnailUrl` goes through `resolveImageUrl` too, as the file header explains, so there is no separate thumbnail helper to test.
- The tests check the resulting URL string. Nothing here verifies that an image actually loads.
