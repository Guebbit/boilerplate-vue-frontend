---
source: tests/unit/infrastructure/utils/use-link-token.spec.ts
generated_at: 2026-12-14T09:11:20.484839+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/infrastructure/utils/use-link-token.spec.ts

## Purpose
Vitest unit spec for the helpers in `src/infrastructure/utils/use-link-token.ts`. It covers how a one-time token carried in a mailed link's URL fragment (e.g. `#token=...`) is read, how that fragment is told apart from an ordinary in-page anchor, and that the cleanup removes the fragment from the URL without adding a history entry.

## Key elements
- `noRender`: a render function returning `null`, so the probe component only needs `setup` to run.
- `routeWith(hash)`: builds a stub `RouteLocationNormalizedLoaded` with path `/en/password-reset/confirm` and the given hash.
- `describe('readLinkToken')`:
  - Reads the value from `#token=abc123`.
  - Percent-decodes it, so `#token=a%2Fb%26c%3Dd` becomes `a/b&c=d`.
  - Returns `''` for an empty hash or a fragment with no token (`#section`).
- `describe('isAnchorHash')`:
  - `#details` returns true.
  - `#token=abc` and `''` return false.
- `describe('useLinkTokenCleanup')`:
  - Mounts a `defineComponent` probe that calls `useLinkTokenCleanup(route, router)` in `setup`.
  - Asserts `router.replace` is not called before mount.
  - Asserts that after mount it is called with `{ path: '/en/password-reset/confirm', hash: '' }`.

## Relationships
- `tests/support/stub.ts`: supplies `asStub`, which casts partial objects to `RouteLocationNormalizedLoaded` and `Router` (the latter with only a mocked `replace`).
- Tests the exports `isAnchorHash`, `readLinkToken` and `useLinkTokenCleanup` from `src/infrastructure/utils/use-link-token.ts`, which is imported through the `@/` alias.
- Uses `mount` from `@vue/test-utils` to run the composable inside a component lifecycle.

## Notes
- "No new history entry" is checked indirectly: the test asserts that `router.replace` (not `push`) is called with the route's own path and an empty hash.
- The cleanup is expected to run on mount, not at call time, so the test checks `replace` has not been called before `mount(Probe)`.
