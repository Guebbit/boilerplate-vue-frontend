---
source: src/infrastructure/utils/use-link-token.ts
source_sha256: 5d3d18ff775d28d42214dea6758abb7ce007afc0db503d33220183e1b08252d7
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-29T05:54:27.847937+00:00
model: claude-code:claude-sonnet-5-5
---

# src/infrastructure/utils/use-link-token.ts

## Purpose
Handles the one-time token carried in the URL fragment (`#token=…`) of a mailed link. A fragment is never sent to a server, so it avoids access logs, proxy logs and `Referer` headers. This file closes the remaining exposure, which is the tab's own history and telemetry. It reads the token and then erases it from the URL.

## Key elements
- **`readLinkToken(route)`** returns the `token` value from `route.hash`, or `''` if there is none. It uses `URLSearchParams`, which percent-decodes the value. It is meant to be called synchronously before mount, so the form state can be seeded from it.
- **`isAnchorHash(hash)`** is a boolean check for a real in-page anchor (`#section`). It is not an anchor when the hash is empty or contains `=`, which marks a key/value credential fragment. This avoids a `querySelector` syntax error when scrolling to the hash.
- **`useLinkTokenCleanup(route, router, take)`** is a composable that does two things:
  - On mount, it calls `router.replace({ path: route.path, hash: '' })`. This adds no history entry, so `back` never returns to a page carrying a spent token.
  - It watches `route.hash`. If a newer link is pasted into the open page and carries a token, it passes the token to `take` and then drops the fragment. If there is no token (the cleanup's own change, or a plain anchor), it does nothing.

## Relationships
Uses `vue` (`onMounted`, `watch`) and `vue-router` (the `Router` and `RouteLocationNormalizedLoaded` types). No other files in the dependency graph are linked to it. The code comments say a failed navigation is reported through `router.onError` in `app/router/index.ts`.

## Notes
- The caller must read the token with `readLinkToken` into its own form state before the cleanup runs. `router.replace` clears the URL but not the caller's copy.
- `take` is not called on mount, only for later hash changes.
- The replace uses `path`, not `name`, so the locale prefix and dynamic segments are kept.
- The cleanup runs on mount, before the form's submit, so the exchange request is sent with the URL already clean.
- The `router.replace` promise is deliberately not awaited (`void`, with an eslint-disable comment).
