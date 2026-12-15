---
source: src/modules/account/index.ts
source_sha256: f3d6dd28c224973f15725052a24e62483075d4d1c5359b886b7a8e9b6eea3381
context_sha256: e5c4e1db8cb1ff1397275fbf3482028cb8ccc6daebd0a2c3437459f34eeef8c6
generated_at: 2026-12-14T10:12:38.720027+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/account/index.ts

## Purpose
Public barrel for the Account module. It re-exports everything sibling modules are allowed to import (stores, composables, components, email-verification helpers), so consumers have a single entry point instead of reaching into internal paths. It follows the module-boundary rule in `docs/understand/strategic-ddd.md` §5.

## Key elements
- **Store re-exports (`export *`)**: `stores/auth`, `credential`, `deletion-restore`, `oauth-links`, `oauth-providers`, `profile`, `sessions`, `two-factor`, `reauth`.
- **Composable re-exports (`export *`)**: `use-countdown`, `use-method-label`, `use-password-breach-check`, `use-password-strength`, `use-post-login-redirect`.
- **`./email-verification`**: re-exported wholesale.
- **Profile and security components**: `ProfileAvatar`, `ProfileConnectedAccounts`, `ProfileDeleteAccount`, `ProfileExportData`, `ProfilePasswordChange`, `ProfileSessions`, `ProfileTwoFactor`.
- **Auth and sign-up components**: `LinkTokenConfirmCard`, `OAuthButtons`, `PasswordStrengthMeter`, `TermsAcceptanceCheckbox`, `TwoFactorBackupCodes`, `TwoFactorEnroll`.
- **App-shell components**: `AccountStorageRows`, `AppStaffEnrollmentBanner`, `AppVerificationBanner`, `IdleSessionDialog`, `ReauthDialog`.

All components are Vue SFCs, re-exported with `export { default as X }`.

## Relationships
Each listed component neighbor under `src/modules/account/components/` is re-exported here by name: `AccountStorageRows`, `AppStaffEnrollmentBanner`, `AppVerificationBanner`, `IdleSessionDialog`, `LinkTokenConfirmCard`, `OAuthButtons`, `PasswordStrengthMeter`, `ProfileAvatar`, `ProfileConnectedAccounts`, `ProfileDeleteAccount`, `ProfileExportData`, `ProfilePasswordChange`, `ProfileSessions`, `ProfileTwoFactor` and `ReauthDialog`. The barrel contains no logic of its own. `TermsAcceptanceCheckbox`, `TwoFactorBackupCodes` and `TwoFactorEnroll` are also re-exported here, though they are not in the neighbor list.

## Notes
- Unused exports are allowed on purpose. An unused export costs nothing, while a missing one leads the next author to copy the logic.
- Never published through this barrel: views, routes, the manifest, `response-schemas.ts` and locales.
- `schemas.ts` is also not published unless a sibling imports it. It pulls the generated Zod contract into the entry chunk, which `tests/cross-cutting/entry-chunk-budget.spec.ts` budgets. Keep this in mind before adding schema exports.
- `export *` means any new export added to a re-exported store or composable becomes public automatically.
