---
source: tests/unit/infrastructure/utils/use-link-token.spec.ts
source_sha256: 7798bae49deaf400252b8405236f2ea308d5ab62e92298107eddad63236dc55c
context_sha256: 159984057f9844fca37dbd6aaf7afaabc64d951a6c022b5635045f60decf94c8
generated_at: 2026-12-15T05:37:01.764834+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/infrastructure/utils/use-link-token.spec.ts

## Purpose
Unit tests for the helpers in `src/infrastructure/utils/use-link-token.ts`. That module handles the one-time token that mailed links (e.g. password reset confirmation) carry in the URL fragment. The tests cover how the token is read, how a key/value fragment is told apart from a real in-page anchor, and that cleanup removes the fragment without adding a history entry.

## Key elements
- **`noRender`**: render function that returns `null`. The probe component only needs `setup` to run.
- **`routeWith(hash)`**: builds a stub `RouteLocationNormalizedLoaded` with path `/en/password-reset/confirm` and the given `hash`.
- **`describe('readLinkToken')`**:
  - `#token=abc123` returns `abc123`.
  - Percent-encoded values are decoded: `#token=a%2Fb%26c%3Dd` returns `a/b&c=d`.
  - An empty hash, or a fragment with no token (`#section`), returns `''`.
- **`describe('isAnchorHash')`**:
  - `#details` returns `true`.
  - `#token=abc` and `''` return `false`.
- **`describe('useLinkTokenCleanup')`**:
  - Mounts a `Probe` component (built with `defineComponent` and `mount` from `@vue/test-utils`) whose `setup` calls `useLinkTokenCleanup(route, router)`.
  - Asserts that `router.replace` is not called before mount.
  - Asserts that after mount it is called with `{ path: '/en/password-reset/confirm', hash: '' }`.

## Relationships
- Imports `asStub` from `tests/support/stub.ts` to build partial `RouteLocationNormalizedLoaded` and `Router` objects. The `Router` stub has only a `replace` mock that resolves to `undefined`.

## Notes
- Cleanup is checked with `router.replace`, not `push`. This is how the "no new history entry" requirement is verified.
- The route and router are partial stubs. They carry only the fields the helpers read (`path`, `hash`, `replace`).
- `useLinkTokenCleanup` is a composable, so the test calls it inside a mounted component's `setup`. The call happens on mount, not at `setup` time.
