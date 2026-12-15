---
source: src/app/utils/error-messages.ts
source_sha256: 1607e89a0dd0cd9d9e4ea7214945c0d3ca8f086764400ad838fa112337d49bbf
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-14T09:53:41.365638+00:00
model: claude-code:claude-sonnet-5-5
---

# src/app/utils/error-messages.ts

## Purpose
Decides which error-page messages may be shown as themselves and which must be replaced by one generic key. A router error's message can be free-form text, such as a stale chunk's URL or a caught `Error.message`. Showing it verbatim would leak implementation details into the page, the URL and Umami's pageview. This file holds the single predicate that its consumers use, so they cannot disagree about what counts as "known".

## Key elements
- `GENERIC_ERROR_KEY` (exported const): `'error-page.unexpected'`. This is the fallback key for any message that isn't recognised, including a thrown message, a fetch failure's text, a stale chunk's URL, or no message at all.
- `isKnownErrorMessage(message: string): boolean` (exported): returns `true` only if `message` starts with an allowed dictionary namespace prefix. The message can be a route's `:message` param or a caught error's `.message`.
- `KNOWN_ERROR_MESSAGE_PREFIXES` (module-private): `['error-page.', 'navigation.']`, the dictionary namespaces whose keys may be shown directly.

## Relationships
No dependency-graph neighbors are listed, and the file has no imports of its own.

## Notes
- The check is only a `startsWith` test on the prefix. It doesn't verify that the key exists in the dictionary.
- To allow a new namespace of keys to be shown directly, add its prefix to `KNOWN_ERROR_MESSAGE_PREFIXES`.
