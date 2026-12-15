---
source: src/modules/account/routes.ts
source_sha256: 3b61bd34094e5a4467ebb27c3130bef092b5f64a55358a8eae91b3f04f0f0349
context_sha256: 2df118acfdad861b5f0557b103d0bbe81feb7969b219f8c9e9e4b6f44000cab9
generated_at: 2026-12-14T10:13:27.309710+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/account/routes.ts

## Purpose
The account module's route table: a single default-exported array of `RouteRecordRaw` that the kernel splices into the app router. Each entry pairs a path with `meta.access` (read by the route guard) and a `meta.title` i18n key. All views are lazy-loaded.

## Key elements
- **Default export (`RouteRecordRaw[]`, `satisfies`-checked)**: the whole route table.
- **Guest routes** (`access: 'guest'`): `login`, `signup`, `login/2fa` (`TwoFactorChallenge`), `login/restore` (`AccountRestoreChallenge`), `password-reset` (`PasswordResetRequest`).
- **Public token routes** (no `access` set; the emailed or redirected token is the credential): `password-reset/confirm`, `account-setup`, `account-restore`, `verify-email/confirm`, `email-change/confirm`, `email-change/undo`, `oauth/callback`.
- **Authenticated routes** (`access: 'auth'`): `profile` (`Profile`) and `account-export` (`AccountExportDownload`).
- **`terms`**: named via `staticPageRouteName('terms')` from `src/infrastructure/static-pages.ts`, and renders `TermsPage.vue`. It has no `access` set.
- **`logout` (`Logout`)**: a routeless inline component. Its `beforeRouteEnter` calls `logout()` from `useAccountAuthStore()` and then redirects to `Home` with the current `locale` param. It redirects the same way whether the call succeeds or fails.
- **`account-setup`**: reuses `PasswordResetConfirm.vue` with `props: { mode: 'setup' }`. This is the first-password flow for staff-created accounts, and it always asks for the Terms tick.

## Relationships
- **`src/modules/account/stores/auth.ts`**: `useAccountAuthStore` supplies the `logout` action used by the `Logout` route.
- **`src/modules/account/module.ts`**: a graph neighbor, presumably the module definition that exposes this array to the kernel. That wiring isn't visible in this file.
- **`src/modules/account/tests/routes.spec.ts`**: the test spec for this route table.
- **`./views/*.vue`**: each route lazy-imports its view component.

## Notes
- Routes with no `access` meta are deliberately public. Comments in the file explain that the token is the credential, so a signed-in browser can still open them. For example, a password reset ends every session, including the current tab's.
- Guest-only routes are not available to signed-in visitors, including the 2FA and restore challenge steps.
- `oauth/callback` is reached via the backend's redirect through the locale-less `/oauth/callback` shell in `src/app/router/index.ts`, with an anonymous browser mid-flow.
- `Logout` returns a destination from `beforeRouteEnter` rather than calling `next(...)`. The callback style is deprecated in Vue Router 4 and logs a warning.
- Paths are relative, with no leading slash. The `locale` param comes from a parent route, not from this file.
