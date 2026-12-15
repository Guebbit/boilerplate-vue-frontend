---
source: src/modules/account/stores/auth.ts
source_sha256: c609cdfae0a16a06ff2541c69779b1c5c62ab089926a77a9f951fc965290bc7d
context_sha256: 1412cab97bebf191bd80485390e192b25e4562f0817f0c8fecb1b60ce3f9f189
generated_at: 2026-12-14T10:14:13.294261+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/account/stores/auth.ts

## Purpose
Pinia store (`useAccountAuthStore`, id `account-auth`) that manages the session lifecycle: login, signup, password reset, and logging out. It wraps the generated API calls in the toolkit's `useStructureRestApi` (`fetchAny`) and chains into the credential and profile stores to establish or tear down session state. The editable profile record itself lives in `src/modules/account/stores/profile.ts`.

## Key elements
- **`LoginOutcome`** (exported type): discriminated union returned by `login()`.
  - `{ kind: 'session' }`
  - `{ kind: 'mfa', challenge, expiresAt, methods, defaultMethod? }`
  - `{ kind: 'deletion-pending', challenge, expiresAt, purgeAt }`
- **`useAccountAuthStore`**: the store, exposing the actions below.
- **`toLoginOutcome(data, remember)`** (internal): narrows the raw login response with `in` checks (`mfaRequired`, `deletionPending`). For a plain session, it calls `credential.adoptSession(data, remember)`, then `fetchProfile(true, data.account)`, and resolves to `{ kind: 'session' }`.
- **`login(email, password, remember = false, options?)`**: calls `apiLogin`, where `remember` maps to `RememberTier.long` (otherwise `undefined`). Returns a `LoginOutcome`. Throws if `fetchAny` resolves without a value.
- **`signup({ email, password, username = email, passwordConfirm = password, termsAccepted: true, analyticsConsent? }, options?)`**: JSON-only registration sent through `sendKeyed` with an idempotency key from `useIdempotencyKey()`.
- **`setAvatarAfterSignup(imageUpload, options?)`**: calls `credential.restoreFromCookies()`, then `fetchProfile(true)`, then `updateProfile({ imageUpload }, options)`.
- **`requestPasswordReset(email, options?)`**: starts the reset flow.
- **`confirmPasswordReset(token, password, passwordConfirm, termsAccepted?)`**: completes the reset, then calls `useAccountProfileStore().endLocalSession()`.
- Logout actions: the doc comments describe a "this device" logout and a `logoutEverywhere`. The file content available here cuts off before their implementation.

## Relationships
- **`src/modules/account/stores/credential.ts`**: `useCredentialStore` supplies `adoptSession` and `restoreFromCookies`, and this store calls it for sign-outs.
- **`src/modules/account/stores/profile.ts`**: `useAccountProfileStore` supplies `fetchProfile`, `updateProfile` and `endLocalSession`. The auth store asks it to load a profile after login and to drop its cache on the way out.
- **`src/modules/account/stores/two-factor.ts`**: per the doc comments, the MFA login path continues in `useAccountTwoFactorStore().submitLoginCode`, which carries the `remember` choice forward.
- **`src/modules/account/stores/deletion-restore.ts`**: the `deletion-pending` outcome's challenge is submitted to `POST /account/login/restore`.
- **Tests**: `auth-login-mfa`, `auth-login-restore`, `auth-session`, `auth-signup`, `confirm-once`, `login-antibot`, `password-reset-request-view` and `password-reset-confirm-view` specs cover this store's flows.
- **`ProfileSessions.vue`, `index.ts`, `routes.ts`**: listed as graph neighbors. The visible content shows no direct interaction with them.
- Other imports (not graph neighbors): `@api` (login, signup, reset calls, `RememberTier`) and `@types` (`MfaChallenge`), plus infrastructure modules for the query client, idempotency helpers and analytics consent.

## Notes
- Callers branch on `LoginOutcome.kind` instead of inferring success from which fields are present. On the MFA branch, the store does not touch the session.
- Signup does sign the user in, because the response sets cookies. The access token is minted later, by the router's restore guard or by `setAvatarAfterSignup`.
- The signup idempotency key is reused after a lost connection or `IDEMPOTENCY_IN_FLIGHT`. Any actual answer, including a 5xx or a 422, mints a fresh key.
- The `options` argument (axios overrides) lets the views attach anti-bot `HumanCheck` tokens. Login needs one on retry after `ANTIBOT_VERIFICATION_FAILED`, and the password-reset request route is always guarded once a provider is active.
- If the avatar step fails after signup, the account stays signed in without an avatar.
- `termsAccepted` on password-reset confirmation is only sent when the account has no Terms record, for example a staff-created account.
