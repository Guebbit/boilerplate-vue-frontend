---
source: src/modules/account/components/AppStaffEnrollmentBanner.vue
source_sha256: 8d1e012c4086549933c6a55a4a09375010bf3cc6f5e5b9e5de0c93e053bca15b
context_sha256: e4b3f1ef147ea709b368e301f095947147e37819db92d592035934473dae3b85
generated_at: 2026-12-14T10:06:42.964681+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/account/components/AppStaffEnrollmentBanner.vue

## Purpose
A warning banner, mounted in the app shell so it appears on every page, that tells a signed-in staff member they must set up an authenticator app. Until one is armed, the staff role grants nothing and the staff menu is absent, so the banner explains why and links to the profile page. It relies on the server's `secondFactorRequired` flag (from `abilities` on `GET /account`), not on role names.

## Key elements
- **Named script block** (`export default { name: 'AppStaffEnrollmentBanner' }`): gives the SFC a stable name for devtools and `<KeepAlive>`, since `<script setup>` cannot declare one.
- **`useI18n()` → `t`**: translates the banner message and button label (`staff-enrollment-banner.message`, `staff-enrollment-banner.button`).
- **`storeToRefs(useSessionStore())`**: exposes `viewer` and `secondFactorRequired` as reactive refs.
- **Template**: a `v-alert` (warning, tonal, compact, tile; `data-test="staff-enrollment-banner"`) rendered only when `viewer && secondFactorRequired`. Its `#append` slot holds a text-variant `v-btn` (`data-test="staff-enrollment-go"`) that links to the `Profile` route via `routerLinkI18n` and `RouterLink`.

## Relationships
- **`src/modules/account/index.ts`**: the account module's entry point, listed as a graph neighbor. The file content does not show how it uses this component.
- **`src/modules/account/tests/staff-enrollment-banner.spec.ts`**: the spec for this component. The `data-test` attributes (`staff-enrollment-banner`, `staff-enrollment-go`) are the likely selectors, but the spec's contents are not shown.

## Notes
- The button uses `:component="RouterLink"` together with `:to`, so Vuetify renders it as a router link.
- The banner does not check roles. Visibility depends only on the session store's `secondFactorRequired` flag and the presence of a `viewer`.
