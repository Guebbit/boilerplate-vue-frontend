---
source: src/infrastructure/utils/use-link-token.ts
source_sha256: 84c8899c9e54eb5d8c00a7a6c3c96dcefaabf1d809b67cd9dba4e52e1784b0d0
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-14T10:03:49.852676+00:00
model: claude-code:claude-sonnet-5-5
---

# src/infrastructure/utils/use-link-token.ts

## Purpose
Helpers for a one-time token carried in the URL fragment (`#token=…`) of a mailed link. Fragments are never sent to a server, so the token stays out of access logs, proxy logs and `Referer` headers. The remaining exposure is the tab's own history and telemetry, which this file closes by stripping the fragment after the token has been read.

## Key elements
- `readLinkToken(route)`: returns the `token` value from `route.hash`, percent-decoded via `URLSearchParams`, or `''` if absent. It reads synchronously, before mount, so form state can be seeded from it.
- `isAnchorHash(hash)`: reports whether a hash is a real in-page anchor (`#section`). An empty hash, or one containing `=` (a key/value fragment such as `#token=…`), is not an anchor. Its purpose is to avoid scrolling to a credential, since `=` is invalid in an id selector and would cause a `querySelector` syntax error.
- `useLinkTokenCleanup(route, router)`: a composable that registers an `onMounted` hook. The hook replaces the current route with the same `path` and an empty `hash`, which removes the fragment without adding a history entry. Pressing back therefore never returns to a page with a spent credential.

## Relationships
No graph neighbors. It depends only on `vue` (`onMounted`) and the `vue-router` types `Router` and `RouteLocationNormalizedLoaded`.

## Notes
- Call order matters: read the token with `readLinkToken` first. The route replacement clears only the URL, not the caller's copy.
- Cleanup runs on mount, before the form submits, so the exchange request is sent with the URL already clean.
- It replaces by `path`, not route `name`, so the locale prefix and dynamic segments are preserved.
- The promise returned by the replacement is deliberately discarded (`void`, with an ESLint floating-promise suppression). The source comment says failed navigations are reported through the router's error handler.
