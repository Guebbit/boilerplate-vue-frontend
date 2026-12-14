---
source: src/app/utils/error-messages.ts
source_sha256: 1607e89a0dd0cd9d9e4ea7214945c0d3ca8f086764400ad838fa112337d49bbf
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-14T08:05:47.554723+00:00
model: claude-code:claude-sonnet-5-5
---

# src/app/utils/error-messages.ts

## Purpose
Decides which error-page messages may be shown as themselves and which must be replaced by one generic key. A router error's message can be free-form text (a stale chunk's URL, a caught `Error.message`). Showing it verbatim would leak implementation details into the page, the URL and Umami's pageview. This file is the single predicate that decides what counts as a "known" message.

## Key elements
- `GENERIC_ERROR_KEY` (exported const): `'error-page.unexpected'`. This is the fallback key for any unrecognised message, including a thrown message, a fetch failure's text, a stale chunk's URL, or nothing at all.
- `isKnownErrorMessage(message: string): boolean` (exported): returns `true` only if `message` starts with an allowed dictionary namespace prefix. The input is either a route's `:message` param or a caught error's `.message`.
- `KNOWN_ERROR_MESSAGE_PREFIXES` (module-private): the allowed namespaces, `'error-page.'` and `'navigation.'`.

## Relationships
The dependency graph lists no neighbors, and this file has no imports. It is a self-contained module, and its exports are consumed elsewhere through the shared predicate so that callers never disagree about what is "known".

## Notes
- The check is a plain `startsWith` on the prefix. It only checks the namespace and does not verify that the key exists in the dictionary. Any string beginning with `error-page.` or `navigation.` passes.
- To allow a new message namespace, add its prefix to `KNOWN_ERROR_MESSAGE_PREFIXES`.
