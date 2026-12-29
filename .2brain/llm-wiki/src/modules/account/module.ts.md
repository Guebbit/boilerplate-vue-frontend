---
source: src/modules/account/module.ts
source_sha256: 1e793bc5c7b66ae7391f996ce4e5f2b3386ed13f3cd1bbb5fc4d4cbe8f606e5e
context_sha256: a96a43b3ec81c67f80f18ada3dd942dbf0be81eecd4dbdd8ff863e98501c1d83
generated_at: 2026-12-29T05:58:19.647277+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/account/module.ts

## Purpose
Module manifest for `account`: a plain object (`satisfies AppModule`) that the kernel registry splices in by name. It declares the routes, nav entry, response schemas, locale loaders, UI slot contributions, session credential and dev-only checklist blocks that make up "having the account module enabled". The module covers the visitor's own account: login, signup, profile, password reset and account deletion.

## Key elements
- **Default export manifest** with these fields:
  - `name: 'account'` and `loadingKeys: ['account']`.
  - `routes`, imported from `./routes`.
  - `navigation`: one `Profile` entry (order 70, section `account`, `IdCard` icon, plural 2).
  - `eventTargets: { account: 'UserTarget' }`, so a parked account event opens the user's page.
  - `responseSchemas`, lazy-loaded from `./response-schemas`.
  - `locales`: lazy `en` and `it` JSON dictionaries.
- **`session: SessionCredential`**: how the module proves a session to the shell.
  - `authorize` sets `Authorization: Bearer <accessToken>` when a token exists. In `cookie` mode there is no token and the HttpOnly cookie is sent on its own.
  - `hasSession`, `restore` and `noteActivity` delegate to the credential store.
  - `onUnauthorized` comes from `session-refresh`.
  - `persistLocale` is `persistLocalePreference`.
  - Each member reads `useCredentialStore()` inside the call, never at module scope, because the manifest is read before Pinia is installed.
- **`setup()`**, run once at boot. It calls `saveConsentAnswers()`, which saves the statistics banner's answer to the account on any page. It also fires `useCredentialStore().loadSessionMode()`, which loads the public config (`GET /config`). That call never rejects. A failed read is dropped and retried.
- **`slots`**, all lazy through `defineAsyncComponent`:
  - `privacy-storage`: `AccountStorageRows`.
  - `privacy-sections`: `AccountPrivacyItem`.
  - `app-banners`: `AppVerificationBanner` and `AppStaffEnrollmentBanner`.
  - `app-dialogs`: `ReauthDialog` and `IdleSessionDialog`.
- **`devBlocks`**: a dev-only checklist, defined only when `import.meta.env.DEV` is true. It has an `account` block and an `access` block (roles and permissions). Lines link to routes such as `Signup`, `Login`, `Profile`, `UsersList` and `Admin`. One line shows the session mode from `publicConfig`.
- **`SlotNames` augmentation**: declares the `'terms-sections'` slot on `@/kernel/slots`. It is the operator-must-write checklist on the Terms page. It receives nothing, and contributions are `<li>` items such as `LegalChecklistItem`. This module declares the slot but does not fill it.

## Relationships
- `./stores/credential`: the credential store (`accessToken`, `hasSession`, `restore`, `noteActivity`, `loadSessionMode`) that backs the `session` object and `setup`.
- `./session-refresh`: supplies `onUnauthorized`.
- `./locale-preference`: supplies `persistLocalePreference`.
- `./consent-preference`: supplies `saveConsentAnswers`.
- `./routes`: the route table.
- `src/modules/users/module.ts`: dev blocks link to its `UsersList` route (`routeOf: 'users'`). The header comment says forms validate against the users barrel's `usersSchema` and `usersPasswordSchema`.
- `src/modules/observability/module.ts`: dev blocks link to its `Admin` route (`routeOf: 'observability'`).
- Tests in `tests/` (`development-block`, `profile-account-consent`, `record-targets`, `session-credential`, `session-refresh`, `stay-signed-in-lost`) sit next to the module. Their names suggest they cover the dev blocks, consent, event targets, the session credential and refresh behaviour.
- Also imported: `@/kernel/registry`, `@/infrastructure/session`, `@/infrastructure/static-pages.ts` and `@/infrastructure/config.ts`.

## Notes
- Who the visitor *is* (`viewer`, the rules, `isAuth`) stays in `infrastructure/session`, because router guards read it before domain code runs. This module owns only the session's proof. A build without it is a guest everywhere.
- The `devBlocks` text is excluded from production builds, since Vite folds `import.meta.env.DEV` to false.
- The `SlotNames` augmentation must name the interface exactly as `@/kernel/slots` declares it for declaration merging to work.
- The module is classed as subdomain `generic`. Its context map is in `docs/modules/account.md`.
