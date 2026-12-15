---
source: tests/unit/infrastructure/utils/use-link-token.spec.ts
generated_at: 2026-12-14T12:26:47.916471+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/infrastructure/utils/use-link-token.spec.ts

## Purpose
Unit tests for the helpers in `src/infrastructure/utils/use-link-token.ts`. Those helpers handle the one-time token a mailed link carries in its URL fragment. The tests cover how the token is read, how a key/value fragment is told apart from a real in-page anchor, and that cleanup removes the fragment without adding a history entry.

## Key elements
- `routeWith(hash)`: builds a stub `RouteLocationNormalizedLoaded` with path `/en/password-reset/confirm` and the given hash.
- `noRender`: a render function that returns `null`, so the probe component only needs `setup` to run.
- `describe('readLinkToken')`:
  - Reads `#token=abc123` as `abc123`.
  - Percent-decodes the value, so `a%2Fb%26c%3Dd` becomes `a/b&c=d`.
  - Returns `''` for an empty hash and for a hash with no token (`#section`).
- `describe('isAnchorHash')`:
  - Returns `true` for `#details`.
  - Returns `false` for `#token=abc` and for `''`.
- `describe('useLinkTokenCleanup')`:
  - Mounts a `Probe` component that calls `useLinkTokenCleanup(route, router)` in `setup`.
  - Checks that `router.replace` is not called before mount.
  - Checks that after mount it is called with `{ path: '/en/password-reset/confirm', hash: '' }`.

## Relationships
- `tests/support/stub.ts`: supplies `asStub`, which casts partial objects to `RouteLocationNormalizedLoaded` and `Router`. This lets the tests pass minimal fakes (`{ path, hash }` and `{ replace }`).
- Under test: `readLinkToken`, `isAnchorHash` and `useLinkTokenCleanup` from `src/infrastructure/utils/use-link-token.ts`, imported through the `@/` alias.
- Tooling: Vitest (`describe`, `it`, `expect`, `vi`), `@vue/test-utils` `mount`, and Vue `defineComponent`.

## Notes
- The cleanup is verified through the router's `replace` call, with the original path and an empty hash. The test's `replace` is a `vi.fn()` that resolves. `replace` is the call that avoids a new history entry.
- The cleanup is expected to run on mount, not at the time `useLinkTokenCleanup` is called in `setup`. The test checks this by asserting that `replace` has not been called before `mount`.
