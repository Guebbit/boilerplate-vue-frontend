---
source: src/modules/account/stores/auth.ts
source_sha256: b8eaed4fe3467915169ce9d0340b23dd823ab0aa77ca447ac9876a9f3cc27967
context_sha256: 9254004668630883e0492d219c751c8b1fa6d0753eae5738e0658b061449f48a
generated_at: 2026-12-29T05:58:50.568072+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/account/stores/auth.ts

## Purpose
Pinia store (`useAccountAuthStore`, id `account-auth`) that owns the session lifecycle for the account module. It covers login, signup, password reset, and logging out. It wraps the generated API calls in the toolkit's `useStructureRestApi` (`fetchAny`) and coordinates the credential and profile stores. The editable profile record itself lives in `stores/profile.ts`.

## Key elements
- **`LoginOutcome`** (type): a discriminated union that `login()` resolves with.
  - `{ kind: 'session' }`.
  - `{ kind: 'mfa', challenge, expiresAt, methods, defaultMethod? }`.
  - `{ kind: 'deletion-pending', challenge, expiresAt, purgeAt }`.
- **`useAccountAuthStore`** (export): the store. Its actions are listed below.
- **`toLoginOutcome`** (internal): maps the raw login response to a `LoginOutcome`.
  - It narrows with `'mfaRequired' in data` and `'deletionPending' in data`.
  - Otherwise it calls `credential.adoptSession(data, remember)`, then `fetchProfile(true, data.account)`, and resolves `{ kind: 'session' }`.
- **`login(email, password, remember = false, options?)`**:
  - It calls `apiLogin`, mapping `remember` to `RememberTier.long`, or `undefined` when unchecked.
  - The result goes through `toLoginOutcome`.
  - It throws if `fetchAny` resolves with no value.
  - `options` are axios overrides, used for example to attach an anti-bot `HumanCheck` token on retry.
- **`signup({ email, password, username?, passwordConfirm?, termsAccepted: true, analyticsConsent? }, options?)`**:
  - JSON only.
  - `username` defaults to `email`, and `passwordConfirm` defaults to `password`.
  - It sends through `sendKeyed` with an idempotency key.
  - It resolves `undefined`.
- **`setAvatarAfterSignup(imageUpload, options?)`**: the follow-up for a signup that picked an avatar. It calls `credential.restoreFromCookies()`, then `profile.fetchProfile(true)`, then `profile.updateProfile({ imageUpload }, options)`.
- **`requestPasswordReset(email, options?)`**: starts the reset flow by calling `apiRequestPasswordReset`.
- **`confirmPasswordReset(token, password, passwordConfirm, termsAccepted?)`**: calls `apiConfirmPasswordReset`, then `useAccountProfileStore().endLocalSession()`. `termsAccepted` is sent only when truthy.
- **Logout actions**: the doc comments describe a this-device logout and a `logoutEverywhere`. The visible content cuts off before their implementations.

## Relationships
- **`stores/credential.ts`**: the store uses `useCredentialStore()` to `adoptSession` after login and to `restoreFromCookies` after signup. The doc comment says it also calls the credential store's sign-outs.
- **`stores/profile.ts`**: `useAccountProfileStore` supplies `fetchProfile`, `updateProfile` and `endLocalSession`. It is also asked to drop its cache on the way out.
- **`stores/two-factor.ts`**: the `mfa` outcome hands off to this store. The remember choice carries into `useAccountTwoFactorStore().submitLoginCode`.
- **`stores/deletion-restore.ts`**: the `deletion-pending` outcome carries the challenge that is submitted to `POST /account/login/restore`.
- **Infrastructure and API imports**: `@/infrastructure/query-client.ts`, `@/infrastructure/http/idempotency.ts` (`sendKeyed`, `useIdempotencyKey`), `@/infrastructure/analytics-consent.ts`, and the `@api` and `@types` modules.
- **Callers and tests**:
  - `ProfileSessions.vue`, `index.ts` and `routes.ts` are neighbors in the graph.
  - The specs cover login with MFA, login restore, session, signup, confirm-once, anti-bot login, login refusal, and the password-reset confirm view.

## Notes
- Signup signs the caller in through cookies only. The access token is minted later by the router's restore guard or by `setAvatarAfterSignup`.
- `signupIdempotencyKey` is reused on a lost connection or `IDEMPOTENCY_IN_FLIGHT`. Any actual answer, including a 5xx or a 422, mints a fresh key.
- The MFA branch of `login` does not touch the session store, because an `MfaChallenge` carries no token.
- A failed `setAvatarAfterSignup` leaves a signed-in account with no avatar.
- Actions chain `.then` into the other stores instead of awaiting them stepwise.
