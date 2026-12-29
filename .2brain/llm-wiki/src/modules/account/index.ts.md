---
source: src/modules/account/index.ts
source_sha256: 413f0b1dc0f625b9d427bfb08855f1cc07d27ede19c2865ab2ec55e402e15f03
context_sha256: e5c4e1db8cb1ff1397275fbf3482028cb8ccc6daebd0a2c3437459f34eeef8c6
generated_at: 2026-12-29T05:58:01.673365+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/account/index.ts

## Purpose
Public barrel for the `account` module. It lists everything a sibling module may import: stores, composables, components and a few helper modules. Siblings import from here, not from the module's internals. The file's header says unused exports are allowed on purpose, because a missing export makes the next author copy the logic.

## Key elements
- **Stores** (`export *`): `auth`, `credential`, `deletion-restore`, `oauth-links`, `oauth-providers`, `profile`, `sessions`, `two-factor`, `reauth`.
- **Composables** (`export *`): `use-countdown`, `use-method-label`, `use-password-breach-check`, `use-password-strength`, `use-post-login-redirect`.
- **Helper modules** (`export *`): `email-verification`, `unfinished-sign-out`.
- **Profile components** (re-exported as named exports from the default export): `ProfileAvatar`, `ProfileConnectedAccounts`, `ProfileDeleteAccount`, `ProfileExportData`, `ProfilePasswordChange`, `ProfileSessions`, `ProfileTwoFactor`.
- **Auth and credential components**: `LinkTokenConfirmCard`, `OAuthButtons`, `PasswordStrengthMeter`, `TermsAcceptanceCheckbox`, `TwoFactorBackupCodes`, `TwoFactorEnroll`.
- **App-shell components**: `AccountStorageRows`, `AppStaffEnrollmentBanner`, `AppVerificationBanner`, `IdleSessionDialog`, `ReauthDialog`.

## Relationships
- Re-exports each of the Vue components listed as neighbors under a named export. These are `AccountStorageRows`, `AppStaffEnrollmentBanner`, `AppVerificationBanner`, `IdleSessionDialog`, `LinkTokenConfirmCard`, `OAuthButtons`, `PasswordStrengthMeter`, `ProfileAvatar`, `ProfileConnectedAccounts`, `ProfileDeleteAccount`, `ProfileExportData`, `ProfilePasswordChange`, `ProfileSessions`, `ProfileTwoFactor` and `ReauthDialog`.
- Also re-exports `TermsAcceptanceCheckbox`, `TwoFactorBackupCodes` and `TwoFactorEnroll`, and the stores, composables and helper modules above. These are not in the neighbor list.
- Sibling modules are the intended consumers. The header points to `docs/understand/strategic-ddd.md` §5 for the rule.

## Notes
- Deliberately not exported: views, routes, the manifest, `response-schemas.ts` and locales.
- `schemas.ts` is exported only if a sibling imports it. It pulls the generated Zod contract into the entry chunk, and `tests/cross-cutting/entry-chunk-budget.spec.ts` budgets that chunk.
- `export *` re-exports everything public in a module. Names added to those stores, composables or helper modules become part of the module's public API automatically, and so do any name collisions between them.
