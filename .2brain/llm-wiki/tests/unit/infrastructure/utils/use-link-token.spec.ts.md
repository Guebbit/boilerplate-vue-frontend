---
source: tests/unit/infrastructure/utils/use-link-token.spec.ts
source_sha256: 7798bae49deaf400252b8405236f2ea308d5ab62e92298107eddad63236dc55c
context_sha256: 159984057f9844fca37dbd6aaf7afaabc64d951a6c022b5635045f60decf94c8
generated_at: 2026-12-19T06:41:54.935917+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/infrastructure/utils/use-link-token.spec.ts

## Purpose
Unit tests for the helpers in `src/infrastructure/utils/use-link-token.ts`. They cover how a one-time token carried in the URL fragment of a mailed link is read, how that fragment is told apart from a real in-page anchor, and how cleanup removes the fragment from the URL without adding a history entry.

## Key elements
- `routeWith(hash)`: builds a stubbed `RouteLocationNormalizedLoaded` with path `/en/password-reset/confirm` and the given hash. It uses `asStub`.
- `noRender`: a render function that returns `null`. The probe component only needs its `setup` to run.
- `describe('readLinkToken')`:
  - Reads `#token=abc123` as `abc123`.
  - Decodes percent-encoded values: `#token=a%2Fb%26c%3Dd` becomes `a/b&c=d`.
  - Returns `''` when there is no fragment, or when the fragment has no token (`#section`).
- `describe('isAnchorHash')`:
  - `#details` returns `true`.
  - `#token=abc` and `''` return `false`.
- `describe('useLinkTokenCleanup')`:
  - Mounts a `Probe` component whose `setup` calls `useLinkTokenCleanup(route, router)`.
  - Before mount, `router.replace` has not been called.
  - After mount, `router.replace` is called with `{ path: '/en/password-reset/confirm', hash: '' }`.

## Relationships
- `tests/support/stub.ts`: supplies `asStub`. The spec uses it to build partial `RouteLocationNormalizedLoaded` and `Router` objects, where `Router` has only a `replace` mock.

## Notes
- The cleanup test checks that the call happens on mount, not at setup time. It asserts `replace` is not called before `mount(Probe)`.
- The test expects `router.replace`, not `push`, which keeps the fragment out of history.
- The stubbed `replace` returns a resolved promise via `mockResolvedValue(undefined)`.
