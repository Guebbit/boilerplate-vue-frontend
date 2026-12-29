---
source: src/infrastructure/utils/use-link-token.ts
source_sha256: 5d3d18ff775d28d42214dea6758abb7ce007afc0db503d33220183e1b08252d7
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-29T05:09:38.016513+00:00
model: claude-code:claude-sonnet-5-5
---

# src/infrastructure/utils/use-link-token.ts

## Purpose
Handles the one-time token that a mailed link carries in its URL fragment (`#token=…`). Fragments are never sent to a server, so the token stays out of access logs, proxy logs and `Referer` headers. This file closes the remaining exposure, which is the tab's own history and telemetry, by erasing the fragment after the token has been read.

## Key elements
- **`readLinkToken(route)`** returns the `token` value from `route.hash`, or `''` if there is none. It parses the fragment with `URLSearchParams`, which percent-decodes the value. Call it synchronously before mount, so the form state can be seeded from it.
- **`isAnchorHash(hash)`** returns a boolean: it is positive for a real in-page anchor (`#section`) and negative for a key/value fragment (`#token=…`) or an empty hash. It treats a hash containing `=` as a credential, because scrolling to one would be a `querySelector` syntax error.
- **`useLinkTokenCleanup(route, router, take)`** is a composable that does two things:
  - On mount, it calls `router.replace({ path: route.path, hash: '' })`. This adds no new history entry, so `back` never lands on a page with a spent credential.
  - It watches `route.hash`. If a newer link is pasted into the open page and its hash carries a token, it passes the token to `take(token)` and then drops the fragment. If the hash has no token (the cleanup's own change, or a plain anchor), it does nothing.

## Relationships
No graph neighbors. The file depends only on `vue` (`onMounted`, `watch`) and the `vue-router` types. Its comments point to `app/router/index.ts`, where `router.onError` reports navigation errors.

## Notes
- Read the token with `readLinkToken` into form state before `useLinkTokenCleanup` runs. `router.replace` clears the URL, not the caller's own copy.
- Cleanup replaces by `path`, not `name`, so the locale prefix and dynamic segments are preserved.
- `take` is not called on mount, only for later hash changes.
- The `router.replace` promise is deliberately not awaited. An ESLint disable comment marks this, and navigation errors go through `router.onError`.
