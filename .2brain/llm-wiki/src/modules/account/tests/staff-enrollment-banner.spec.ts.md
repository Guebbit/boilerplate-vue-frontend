---
source: src/modules/account/tests/staff-enrollment-banner.spec.ts
generated_at: 2026-12-14T10:30:17.880250+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/account/tests/staff-enrollment-banner.spec.ts

## Purpose
Vitest spec for `AppStaffEnrollmentBanner`. It verifies that the banner is driven by the server-published `secondFactorRequired` flag rather than by a role name: staff whose role already has an app set up see nothing, guests never see it, and only a signed-in viewer with the flag set is prompted.

## Key elements
- `session` — a hand-built mock of the session store with two refs: `viewer` (`{ email, role? }` or `undefined`) and `secondFactorRequired` (boolean).
- `mountBanner()` — mounts the component with a real Pinia (`createPinia()`) and the real Vuetify instance from `@/ui/vuetify`.
- Module mocks:
  - `src/infrastructure/session.ts` (imported as `@/infrastructure/session.ts`): `useSessionStore` returns `session`.
  - `vue-router`: `RouterLink` is replaced with a stub `<a><slot /></a>`.
  - `src/i18n/router-link.ts` (imported as `@/i18n/router-link.ts`): `routerLinkI18n` returns its argument unchanged.
  - `vue-i18n`: `useI18n().t` returns the key.
- `beforeEach` — resets `viewer` to `undefined` and `secondFactorRequired` to `false`.
- Test cases:
  - Guest with a lingering `secondFactorRequired = true`: no `[data-test="staff-enrollment-banner"]`.
  - Signed-in `manager` with the flag `false`: no banner.
  - Signed-in `manager` with the flag `true`: both `[data-test="staff-enrollment-banner"]` and `[data-test="staff-enrollment-go"]` exist.

## Relationships
- Imports and mounts `src/modules/account/components/AppStaffEnrollmentBanner.vue` (imported as `../components/AppStaffEnrollmentBanner.vue`), the only component under test. It is checked through its `data-test` hooks `staff-enrollment-banner` and `staff-enrollment-go`.
- The mocks stand in for the session store, router link and i18n that the component relies on.

## Notes
- The guest case is deliberate: a stale flag must not show the banner without a viewer.
- Because `t` returns the key, the tests do not check translated text.
- Because `RouterLink` is stubbed, link targets are not verified.
