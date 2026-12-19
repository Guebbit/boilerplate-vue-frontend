---
source: src/modules/account/tests/staff-enrollment-banner.spec.ts
generated_at: 2026-12-19T06:16:43.132347+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/account/tests/staff-enrollment-banner.spec.ts

## Purpose
Vitest spec for the `AppStaffEnrollmentBanner` component. It checks that the banner is driven by the server-published `secondFactorRequired` flag, not by a role name. A staff role that already holds an app sees nothing, and a guest never sees the banner.

## Key elements
- **`session`**: A mock session store with two refs. `viewer` is `{ email, role? } | undefined`. `secondFactorRequired` is a boolean that defaults to `false`.
- **`vi.mock('@/infrastructure/session.ts', ...)`**: Replaces `useSessionStore` so it returns the `session` object.
- **Other mocks**:
  - `vue-router`: `RouterLink` becomes a bare `<a><slot /></a>`.
  - `src/i18n/router-link.ts` (imported as `@/i18n/router-link.ts`): `routerLinkI18n` returns its argument unchanged.
  - `vue-i18n`: `useI18n().t` returns the key.
- **`mountBanner()`**: Mounts the component with a real `createPinia()` and the app's `vuetify` plugin.
- **`beforeEach`**: Resets `viewer` to `undefined` and `secondFactorRequired` to `false`.
- **Test cases**:
  - A guest with the flag set sees no banner.
  - A signed-in `manager` with the flag off sees no banner.
  - A `manager` with the flag on sees the banner and the go link.
- **Selectors**: `[data-test="staff-enrollment-banner"]` and `[data-test="staff-enrollment-go"]`.

## Relationships
- Tests `src/modules/account/components/AppStaffEnrollmentBanner.vue`, which it imports and mounts. The component's render conditions (a viewer is present and `secondFactorRequired` is true) are checked through those `data-test` hooks.
- The component reads from the session store, which this spec mocks.

## Notes
- The guest case sets the flag to `true` with no viewer. This confirms that a lingering flag doesn't show the banner without a viewer.
- The role (`manager`) is incidental. The visible-vs-hidden outcome changes only with `secondFactorRequired`.
- Translation keys are returned as-is, so the tests don't depend on locale text.
