---
source: src/infrastructure/utils/use-link-token.ts
source_sha256: 84c8899c9e54eb5d8c00a7a6c3c96dcefaabf1d809b67cd9dba4e52e1784b0d0
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-14T08:15:41.523691+00:00
model: claude-code:claude-sonnet-5-5
---

# src/infrastructure/utils/use-link-token.ts

## Purpose
Helpers for a one-time token carried in the URL fragment (`#token=…`) of a mailed link. A fragment is never sent to a server, so the token stays out of access logs, proxy logs and `Referer` headers. The remaining exposure is the tab's own history and telemetry, which this file closes by stripping the fragment after the token has been read.

## Key elements
- `readLinkToken(route)`: returns the `token` value from `route.hash`, or `''` if absent. It parses the hash with `URLSearchParams`, which percent-decodes the value. It is meant to be called synchronously before mount, so form state can be seeded from it.
- `isAnchorHash(hash)`: returns a boolean that is positive only for a non-empty hash with no `=`, i.e. a real in-page anchor such as `#section`. A key/value fragment like `#token=…` is rejected. This stops a credential hash from being used as a selector, which would throw a `querySelector` syntax error.
- `useLinkTokenCleanup(route, router)`: a composable that registers an `onMounted` hook calling `router.replace({ path: route.path, hash: '' })`. The call is fire-and-forget (`void`).

## Relationships
No graph neighbors. It imports `onMounted` from `vue` and the `Router` and `RouteLocationNormalizedLoaded` types from `vue-router`.

## Notes
- Call order matters: `readLinkToken` must run first, because `router.replace` only clears the URL and not the caller's copy of the token.
- `replace` adds no history entry, so `back` never returns to a page carrying a spent token.
- It replaces by `path` rather than `name`, so the locale prefix and dynamic segments are preserved.
- The cleanup runs on mount, before the form submit, so the token exchange request is sent with the URL already clean.
- The router is passed in as a parameter so callers don't need their own `useRouter()`.
