---
source: src/modules/account/tests/verification-banner.spec.ts
generated_at: 2026-12-19T06:17:39.509353+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/account/tests/verification-banner.spec.ts

## Purpose
Vitest spec for the `AppVerificationBanner` component. It checks that the banner is shown or hidden according to `viewer.verified` only. Shop permissions such as `checkout:Cart` play no part. This covers platform-only operators who hold no `Cart` subject. They must still see the banner while unverified.

## Key elements
- `resendEmailVerification`: a `vi.fn` stub for the resend call. It is reset in `beforeEach`.
- `session`: a mocked session store holding a `viewer` ref. The ref is either `undefined` (guest) or `{ email, verified }`.
- `vi.mock('@/infrastructure/session.ts')`: mocks `src/infrastructure/session.ts` so `useSessionStore` returns the `session` object.
- `vi.mock('../email-verification.ts')`: mocks `src/modules/account/email-verification.ts`. It replaces `resendEmailVerification` with a call to the stub and makes `emailVerifyResendRetryAfter` return `undefined`.
- `vi.mock('vue-i18n')`: keeps the real module but overrides `useI18n`. `t` returns the key, plus `:<seconds>` when options are passed.
- `mountBanner()`: mounts the component with a real Pinia and the app's Vuetify instance (`@/ui/vuetify`).
- Test cases, all looking for `[data-test="verify-banner"]`:
  - Guest: no banner.
  - Unverified visitor: banner shown.
  - Unverified operator on a platform-only build: banner shown. This is a regression test for the old `!can('checkout', 'Cart')` check, which hid the banner from such operators.
  - Verified visitor: no banner.

## Relationships
- Mounts and tests `src/modules/account/components/AppVerificationBanner.vue`.
- The component's session store, email-verification helpers and i18n are replaced with mocks. The tests assume the component reads `viewer` from the session store and renders an element with `data-test="verify-banner"`.

## Notes
- The tests never set up permissions or a `Cart` subject. The point is that visibility must not depend on them.
- No test clicks resend or exercises the retry-after countdown. Those dependencies are only stubbed.
