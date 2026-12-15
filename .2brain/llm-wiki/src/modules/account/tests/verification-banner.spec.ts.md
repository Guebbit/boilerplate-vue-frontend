---
source: src/modules/account/tests/verification-banner.spec.ts
generated_at: 2026-12-14T10:32:35.442409+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/account/tests/verification-banner.spec.ts

## Purpose
Vitest spec for `AppVerificationBanner`. It pins down that the banner's visibility depends only on `viewer.verified`, not on shop permissions. An unverified platform-only operator (no `Cart` subject) must see it, and a verified customer must not.

## Key elements
- `resendEmailVerification`: `vi.fn` stub for the resend call, reset in `beforeEach`.
- `session`: fake session store exposing a `viewer` ref (`{ email, verified }` or `undefined`), returned by the mocked `useSessionStore`.
- `vi.mock` calls:
  - `src/infrastructure/session.ts` (imported as `@/infrastructure/session.ts`) returns the fake `session`.
  - `src/modules/account/email-verification.ts` (imported as `../email-verification.ts`) supplies `resendEmailVerification` (delegating to the stub) and `emailVerifyResendRetryAfter` (returns `undefined`).
  - `vue-i18n` keeps the real module but overrides `useI18n` so `t(key, { seconds })` returns `key` or `key:seconds`.
- `mountBanner`: mounts the component with a real Pinia and the app's Vuetify instance.
- Test cases, all looking for `[data-test="verify-banner"]`:
  - Guest (no viewer): banner absent.
  - Unverified visitor: banner present.
  - Unverified operator on a platform-only build: banner present. This is a regression test for the old `!can('checkout', 'Cart')` check, which hid the banner from such operators.
  - Verified visitor: banner absent.

## Relationships
- Mounts `src/modules/account/components/AppVerificationBanner.vue` and asserts on its `data-test="verify-banner"` element.
- The component's session store, email-verification helpers and i18n are mocked, so the test only exercises its rendering logic.

## Notes
- The tests never set up `checkout:Cart` permissions or click the resend button. The stubbed resend and retry-after helpers are not asserted on.
- The i18n mock means text assertions would see raw keys, not translated strings.
