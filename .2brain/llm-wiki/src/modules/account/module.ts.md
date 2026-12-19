---
source: src/modules/account/module.ts
source_sha256: 611f13a8b7d52a974a971d8d0e5c143e3a55b171d7e1cb325fd381116e10e386
context_sha256: fc640e65827ea4e37c7d0cb94974af9f3f0850b9c13509f697aadddbc5d92591
generated_at: 2026-12-19T06:12:24.752636+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/account/module.ts

## Purpose
Module manifest for `account`: a plain object satisfying `AppModule` that the kernel registry splices in by name. The routes, nav entry, response schemas, locale loaders, slot contributions and session credential declared here are what "having this module enabled" means. It covers the visitor's own account: login, signup, profile, password reset and account deletion.

## Key elements
- **Default export (`AppModule` manifest)**, with these fields:
  - `name: 'account'` and `loadingKeys: ['account']`.
  - `routes`, imported from `./routes`.
  - `navigation`: one `Profile` entry (icon `IdCard`, section `account`, order 70, `plural: 2`, label key `navigation.label-profile`).
  - `eventTargets: { account: 'UserTarget' }`, so a parked account event opens the account's own page.
  - `responseSchemas`: lazy import of `./response-schemas` (`accountResponseSchemas`).
  - `locales`: lazy `en` and `it` JSON dictionaries.
  - `setup`: fire-and-forget `useCredentialStore().loadSessionMode()`. This reads the public config (`GET /config`) once at boot, and the call never rejects.
  - `devBlocks`: development-only documentation blocks (see Notes).
- **`session: SessionCredential`**: how the module proves a session to the shell.
  - `authorize` adds `Authorization: Bearer <accessToken>` when a token exists. In `cookie` mode there is no token, and the HttpOnly cookie is sent on its own.
  - `hasSession` and `restore` delegate to the credential store.
  - `noteActivity` calls the credential store's `noteActivity()`.
  - `onUnauthorized` comes from `./session-refresh`.
  - `persistLocale` is `persistLocalePreference`.
- **`slots`**: lazy `defineAsyncComponent` contributions.
  - `privacy-storage`: `AccountStorageRows.vue`.
  - `privacy-sections`: `AccountPrivacyItem.vue`.
  - `app-banners`: `AppVerificationBanner.vue` and `AppStaffEnrollmentBanner.vue`.
  - `app-dialogs`: `ReauthDialog.vue` and `IdleSessionDialog.vue`.
- **`SlotNames` augmentation**: declares the slot `'terms-sections': true`. This is the checklist in the red box on the Terms page. It receives no props, and each contribution is one or more `<li>`.

## Relationships
- **`./stores/credential`**: `useCredentialStore` supplies the token, `hasSession`, `restore`, `noteActivity` and `loadSessionMode` used by `session` and `setup`.
- **`./session-refresh`**: provides `onUnauthorized`.
- **`./locale-preference`**: provides `persistLocalePreference`.
- **`./routes`**: the route table.
- **`src/modules/users/module.ts`**: referenced in dev blocks (`routeOf: 'users'`, route `UsersList`). The docblock says forms validate against `usersSchema` and `usersPasswordSchema` from the users barrel.
- **`src/modules/observability/module.ts`**: referenced in dev blocks (`routeOf: 'observability'`, route `Admin`).
- **Tests** in `tests/` (`development-block`, `record-targets`, `session-credential`, `session-refresh`) cover the dev blocks, event targets, session credential and refresh behaviour. `scripts/audit/tier-parity/tier-parity.ts` is also a graph neighbor. This file doesn't say how it uses the manifest.

## Notes
- Credential-store access happens inside each `session` member and inside `setup`, never at module scope. The manifest is read before Pinia is installed.
- `devBlocks` is gated on `import.meta.env.DEV`, which Vite folds to `false` in a build, so none of that text reaches production. It has two blocks: the account's own features, and a second block for `module: 'access'` (roles and permissions). Some lines are `serverOnly`, and one shows the live session mode via `detail`.
- The `SlotNames` augmentation sits in `@/kernel/slots` because declaration merging only works against the interface under its original name.
- The session's proof lives in this module. Who the visitor is stays in `infrastructure/session` so router guards can read it before domain code runs. A build without this module is a guest everywhere.
- The docblock declares the subdomain `generic` and points to `docs/modules/account.md` for the context map.
