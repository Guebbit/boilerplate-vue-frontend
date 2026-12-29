---
source: src/modules/account/routes.ts
source_sha256: cbd707d0ce49218db99c2fe007ca24601f38a525ad3a22bec88117c97e50b3f0
context_sha256: 70f8cba00c477c5814f5819b7bb0488b2362ab882fe5844649cf21aa74abe31c
generated_at: 2026-12-29T05:58:29.039913+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/account/routes.ts

## Purpose
The account module's route table: a single default-exported array of `RouteRecordRaw` that the kernel splices into the app router. Each entry pairs a path with the `meta.access` requirement read by the route guard (`guest`, `auth`, or omitted for public) and a `meta.title` i18n key. All views are lazy-loaded.

## Key elements
- **Default export (`RouteRecordRaw[]`)**: declared with `satisfies`, so the entries are type-checked while keeping their literal types.
- **Guest routes** (`access: 'guest'`): `login`, `signup`, `login/2fa` (`TwoFactorChallenge`), `login/restore` (`AccountRestoreChallenge`) and `password-reset` (`PasswordResetRequest`).
- **Authenticated routes** (`access: 'auth'`): `profile` (`Profile`) and `account-export` (`AccountExportDownload`).
- **Public routes** (no `access`): the token-in-link and callback pages.
  - `password-reset/confirm`
  - `account-setup`
  - `account-restore`
  - `verify-email/confirm`
  - `email-change/confirm`
  - `email-change/undo`
  - `oauth/callback`
  - `terms`
- **`AccountSetup`**: reuses `PasswordResetConfirm.vue` with `props: { mode: 'setup' }`. This is the first-password flow for staff-created accounts, and it always asks for the Terms tick.
- **`terms`**: its route name comes from `staticPageRouteName('terms')`, imported from `@/infrastructure/static-pages.ts`.
- **`Logout`** (`logout`): a routeless inline component. Its `beforeRouteEnter` guard never renders anything.
  - It calls `hidePageUntilNext(router)`, then runs `useAccountAuthStore().logout()` wrapped in `whileSigningOut`.
  - On success it returns a redirect to `Home` with the `locale` param from the target route.
  - On failure it calls `offerToFinishSignOut(router)`. It then returns `Home` if the visit was direct (`from === START_LOCATION`), or `false` to stay on the current page.
  - It returns the destination instead of using the deprecated `next()` callback.

## Relationships
- **`stores/auth.ts`**: `Logout` calls `useAccountAuthStore().logout()`.
- **`unfinished-sign-out.ts`**: supplies `hidePageUntilNext`, `whileSigningOut` and `offerToFinishSignOut`. These handle the case where the server did not confirm the sign-out. The user stays at the address, and the page is hidden behind a window that offers to finish.
- **`module.ts`**: presumably registers this table with the module system. That link is not visible in this file.
- **`tests/routes.spec.ts`** and **`tests/unfinished-sign-out.spec.ts`**: tests covering the route table and the logout and unfinished-sign-out behaviour.
- **`./views/*.vue`**: each route lazy-imports its view.

## Notes
- Public routes are deliberate. In the comments, the token in the emailed link is the credential, and the visitor may or may not hold a session. The guest-only 2FA and restore-challenge steps are guest because a signed-in visitor has no business there.
- `account-export` needs a signed-in session. The API asks for a fresh session before sending the data, and the id in the path is not a credential.
- `oauth/callback` is public because the backend's redirect lands an anonymous browser there mid-flow.
- `useRouter()` is called inside `beforeRouteEnter`, which is outside a component `setup`. This relies on the app's router injection being available at that point.
- The `no-floating-promises` ESLint rule is disabled for `offerToFinishSignOut`, because it never rejects.
