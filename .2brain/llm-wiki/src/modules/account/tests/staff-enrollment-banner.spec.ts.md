---
source: src/modules/account/tests/staff-enrollment-banner.spec.ts
source_sha256: 0c12535718593245c91db1e84fdd108790787a809d701861bf91df198d5ba3de
context_sha256: 9abb0c06fcc02b9247cab07186f964ce2b2a4705599ceb17afa73fc31abd5885
generated_at: 2026-12-24T23:36:35.642701+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/account/tests/staff-enrollment-banner.spec.ts

## Purpose
Vitest spec for the `AppStaffEnrollmentBanner` component. It checks that the banner appears based on the server-published `secondFactorRequired` flag, not on a role name. A staff role that already holds an app sees nothing, and a guest never sees the banner.

## Key elements
- **`session`**: a mock session store with two refs. `viewer` is `{ email, role? }` or `undefined`, and `secondFactorRequired` is a boolean. It is returned from the mocked `useSessionStore`.
- **`mountBanner()`**: mounts `AppStaffEnrollmentBanner` with a real Pinia (`createPinia()`) and the app's Vuetify instance (`@/ui/vuetify`).
- **Module mocks**:
  - `src/infrastructure/session.ts` returns the `session` object above.
  - `vue-router` has `RouterLink` replaced by a plain `<a><slot /></a>`.
  - `src/i18n/router-link.ts` has `routerLinkI18n` return its argument unchanged.
  - `vue-i18n` has `useI18n().t` return the key as-is.
- **`beforeEach`**: resets `viewer` to `undefined` and `secondFactorRequired` to `false`.
- **Test cases**:
  - A guest sees no banner, even when the flag is `true`.
  - A signed-in `manager` with the flag `false` sees no banner.
  - A `manager` with the flag `true` sees the banner (`[data-test="staff-enrollment-banner"]`) and its action (`[data-test="staff-enrollment-go"]`).

## Relationships
- Tests `src/modules/account/components/AppStaffEnrollmentBanner.vue`. It mounts the component and asserts on the `data-test` hooks `staff-enrollment-banner` and `staff-enrollment-go`.
- The component's session store, router link, and i18n dependencies are replaced with mocks, so the tests only exercise the banner's own visibility logic.

## Notes
- Translation keys are not resolved, because `t` returns the key. Tests therefore don't depend on message content.
- The guest test sets the flag to `true` with no viewer. This shows that the banner needs a viewer as well as the flag.
- Role name is not a trigger. The `manager` role appears in both the hidden and the shown cases, and only the flag differs.
