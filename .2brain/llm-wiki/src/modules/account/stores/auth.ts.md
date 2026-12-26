---
source: src/modules/account/stores/auth.ts
source_sha256: f9d1f6b474db4cd36bae3b14ec7b283d70d46874cdeb46755e0b3070b1841cf8
context_sha256: 1412cab97bebf191bd80485390e192b25e4562f0817f0c8fecb1b60ce3f9f189
generated_at: 2026-12-24T23:32:58.209829+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/account/stores/auth.ts

## Purpose
Pinia store (`useAccountAuthStore`, id `account-auth`) for session lifecycle in the account module: login, signup, password reset, and logout. It wraps generated API calls (`@api`) in the toolkit's `useStructureRestApi(...).fetchAny`. It coordinates the credential and profile stores, but does not own the editable profile record itself.

## Key elements
- **`LoginOutcome`** (exported type): a discriminated union on `kind` that `login()` resolves with.
  - `'session'`: a session was established.
  - `'mfa'`: carries `challenge`, `expiresAt`, `methods` and an optional `defaultMethod`.
  - `'deletion-pending'`: carries `challenge`, `expiresAt` and `purgeAt`, for restoring an account scheduled for deletion.
- **`useAccountAuthStore`** (exported store). Actions visible in the provided content:
  - `login(email, password, remember = false, options?)`:
    - Calls `apiLogin`, then maps the response through the internal `toLoginOutcome`.
    - `remember` maps to `RememberTier.long`; unchecked sends `undefined`.
    - `options` are per-call axios overrides, used for example to attach an anti-bot `HumanCheck` token on retry.
    - Throws if `fetchAny` resolves with no value (for example a cancelled read).
  - `signup({ email, password, username?, passwordConfirm?, termsAccepted: true, analyticsConsent? }, options?)`:
    - `username` defaults to `email`, and `passwordConfirm` defaults to `password`.
    - Sends through `sendKeyed` with an idempotency key, and resolves with `undefined`.
  - `setAvatarAfterSignup(imageUpload, options?)`: runs `credential.restoreFromCookies()`, then `profile.fetchProfile(true)`, then `profile.updateProfile({ imageUpload }, options)`.
  - `requestPasswordReset(email, options?)`: starts the reset flow.
  - `confirmPasswordReset(token, password, passwordConfirm, termsAccepted?)`: completes the reset, then calls `useAccountProfileStore().endLocalSession()`.
  - A logout action for this session only is documented as clearing cached user data. A `logoutEverywhere` action is also referenced, but the visible content cuts off before either is defined.
- **`toLoginOutcome`** (internal): narrows the login response using `'mfaRequired' in data` and `'deletionPending' in data`.
  - MFA and deletion-pending responses are returned as-is.
  - Otherwise it calls `credential.adoptSession(data, remember)`, fetches the profile with `fetchProfile(true, data.account)`, and returns `{ kind: 'session' }`.
- **`signupIdempotencyKey`**: from `useIdempotencyKey()`. The same key is resent after a lost connection or `IDEMPOTENCY_IN_FLIGHT`, so one signup can't create two accounts. Any answer, including a 5xx or 422, mints a fresh key for the next attempt.

## Relationships
- **`src/modules/account/stores/credential.ts`**: `useCredentialStore` holds the token. This store calls `adoptSession` and `restoreFromCookies` on it, and its docs say it also calls the credential store's sign-outs.
- **`src/modules/account/stores/profile.ts`**: `useAccountProfileStore` is asked to `fetchProfile` after login, `updateProfile` for the avatar, and `endLocalSession` after a password reset.
- **`src/modules/account/stores/two-factor.ts`**: the MFA branch of `login` hands back a challenge. The docs say the remember choice carries into the second step via `useAccountTwoFactorStore().submitLoginCode`.
- **`src/modules/account/stores/deletion-restore.ts`**: the `deletion-pending` outcome's challenge is submitted to `POST /account/login/restore`. The docs don't say which store makes that call.
- **`src/modules/account/components/ProfileSessions.vue`**: a graph neighbor. The visible content doesn't show how it uses this store.
- **Tests**: `auth-login-mfa`, `auth-login-restore`, `auth-session`, `auth-signup`, `confirm-once`, `login-antibot`, `password-reset-confirm-view` and `password-reset-request-view` specs under `src/modules/account/tests/` cover this store.
- **`src/modules/account/index.ts` and `src/modules/account/routes.ts`**: neighbors in the module, and the docs mention a router restore guard. The visible content doesn't show how they use this store.

## Notes
- Signup sets session cookies, which signs the caller in. The access token is minted later, by the router's restore guard or by `setAvatarAfterSignup`. The signup API takes no image, so the avatar is a separate follow-up call.
- The MFA branch of `login` doesn't touch the session store, because an MFA challenge response carries no token.
- Actions chain `.then` into the other stores rather than awaiting them step by step.
- If `setAvatarAfterSignup` fails, the account stays signed in with no avatar.
- The file's docs point to `docs/understand/modules.md` for why the account domain is split across several stores.
- The store's own imports include `queryClient` (`@/infrastructure/query-client.ts`), `sendKeyed`/`useIdempotencyKey` (`@/infrastructure/http/idempotency.ts`) and `@/infrastructure/analytics-consent.ts`. The docs name the `Login.vue`, `Signup.vue` and `PasswordResetRequest.vue` views as callers that pass per-call axios options.
