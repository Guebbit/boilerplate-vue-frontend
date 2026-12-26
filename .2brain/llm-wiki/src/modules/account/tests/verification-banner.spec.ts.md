---
source: src/modules/account/tests/verification-banner.spec.ts
source_sha256: 139d9431a3d7cb70bffd0e5edbb736a53f661daff590148f9622fad22a6530a7
context_sha256: 9383b7990137c10249b4415c9358c6f31dbb64ea6fec8d2e66be1341a879f93d
generated_at: 2026-12-24T23:37:15.814072+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/account/tests/verification-banner.spec.ts

## Purpose
Vitest spec for the `AppVerificationBanner` component. It checks that the banner depends only on `viewer.verified`, not on shop permissions. An unverified platform-only operator with no `Cart` subject must see it. A verified customer must not see it, even if they hold `checkout:Cart`.

## Key elements
- `resendEmailVerification`: a `vi.fn` stub for the resend call. It is reset in `beforeEach`.
- `session`: a mocked session store holding `viewer` as a `ref` (`{ email, verified }` or `undefined`).
- `vi.mock('@/infrastructure/session.ts')`: makes `useSessionStore` return the `session` object. The path resolves to `src/infrastructure/session.ts`.
- `vi.mock('../email-verification.ts')`: replaces `resendEmailVerification` with the stub, and `emailVerifyResendRetryAfter` returns `undefined`. The path resolves to `src/modules/account/email-verification.ts`.
- `vi.mock('vue-i18n')`: keeps the real module but overrides `useI18n`. Its `t` returns the key, with `:<seconds>` appended when options are passed.
- `mountBanner()`: mounts the component with a real Pinia (`createPinia()`) and the app's Vuetify instance (`@/ui/vuetify`).
- Test cases, each looking for `[data-test="verify-banner"]`:
  - Guest (no viewer): no banner.
  - Unverified visitor: banner shown.
  - Unverified operator on a platform-only build: banner shown. This is a regression test for the old `!can('checkout', 'Cart')` check, which hid the banner from such operators.
  - Verified visitor: no banner.

## Relationships
- Imports and mounts `src/modules/account/components/AppVerificationBanner.vue`, the only component under test.
- Mocks the modules the component uses: the session store, the email-verification helpers and `vue-i18n`. This implies the component reads the viewer from the session store and uses the resend and retry-after helpers.

## Notes
- No test calls `resendEmailVerification`, and the retry-after path is stubbed to `undefined`. The stub is reset but never asserted on, so resend and cooldown behavior is not covered here.
- The i18n mock returns keys rather than translated text, so any text assertions would need to use keys.
