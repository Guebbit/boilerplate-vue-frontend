---
source: src/modules/account/module.ts
source_sha256: 611f13a8b7d52a974a971d8d0e5c143e3a55b171d7e1cb325fd381116e10e386
context_sha256: b0a8a68f41811031e9c44e6a483662134a566200145c1e79fe2ca17d742a4729
generated_at: 2026-12-24T23:32:18.653836+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/account/module.ts

## Purpose
Module manifest for `account`: a plain object (`satisfies AppModule`) that the kernel registry splices in by name. The routes, nav entry, response schemas, locale loaders, slot contributions and session credential declared here are what "having this module enabled" means. The module covers the visitor's own account: login, signup, profile, password reset and account deletion.

## Key elements
- **Default export manifest** with these fields:
  - `name: 'account'` and `loadingKeys: ['account']`.
  - `routes`, imported from `./routes`.
  - `navigation`: a single `Profile` entry (order 70, section `account`, `IdCard` icon, plural 2).
  - `eventTargets: { account: 'UserTarget' }`, so a parked account event opens the account's own page.
  - `responseSchemas`: lazy import of `./response-schemas`.
  - `locales`: lazy `en` and `it` JSON dictionaries, wrapped with `dictionary` from the kernel registry.
  - `setup`: fires `useCredentialStore().loadSessionMode()` once at boot without awaiting it. The comment says it never rejects.
  - `devBlocks`: development-only documentation blocks, set only when `import.meta.env.DEV` is true and `undefined` otherwise. One block covers account features. A second block with `module: 'access'` covers roles and permissions.
  - `slots`, all lazy `defineAsyncComponent` loads:
    - `privacy-storage`: `AccountStorageRows.vue`
    - `privacy-sections`: `AccountPrivacyItem.vue`
    - `app-banners`: `AppVerificationBanner.vue` and `AppStaffEnrollmentBanner.vue`
    - `app-dialogs`: `ReauthDialog.vue` and `IdleSessionDialog.vue`
- **`session`** (`SessionCredential`), which is how the module proves a session to the shell:
  - `authorize` sets a `Bearer` Authorization header when the store has an `accessToken`.
  - `hasSession` and `restore` delegate to the credential store.
  - `noteActivity` delegates to the credential store.
  - `onUnauthorized` comes from `session-refresh`.
  - `persistLocale` is `persistLocalePreference`.
- **`declare module '@/kernel/slots'` augmentation** adds the `'terms-sections'` slot name. It is the checklist in the red box on the Terms page. It receives no props, and contributions are `<li>` items such as `LegalChecklistItem`.

## Relationships
- `src/modules/account/stores/credential.ts`: `useCredentialStore` backs every `session` member and `setup`.
- `src/modules/account/session-refresh.ts`: supplies `onUnauthorized`.
- `src/modules/account/locale-preference.ts`: supplies `persistLocalePreference` as `persistLocale`.
- `src/modules/account/routes.ts`: supplies the module's route table.
- `src/modules/observability/module.ts` and `src/modules/users/module.ts`: dev-block lines use `routeOf: 'observability'` (the `Admin` route) and `routeOf: 'users'` (the `UsersList` route) to link into those modules' routes. The doc comment also says forms validate against `usersSchema` and `usersPasswordSchema` from the users barrel. No import of them appears in this file.
- `src/modules/account/tests/development-block.spec.ts`, `src/modules/account/tests/record-targets.spec.ts`, `src/modules/account/tests/session-credential.spec.ts` and `src/modules/account/tests/session-refresh.spec.ts` are the specs in this module's `tests/` folder. Their names match the dev blocks, event targets, session credential and refresh logic declared here.

## Notes
- The credential store must only be read inside each call, never at module scope. The manifest is read before Pinia is installed.
- `cookie` session mode has no token. The HttpOnly cookie is sent on its own, so `authorize` adds no header.
- The `SlotNames` augmentation is declared against `@/kernel/slots`, not this module. Declaration merging only works against the exact interface.
- Dev-block text is dead code in production builds, because Vite folds `import.meta.env.DEV` to false.
- The `setup` call has an ESLint floating-promise suppression, justified in the source by `loadSessionMode` never rejecting. A failed read is dropped and retried.
- The source marks the module's subdomain as `generic`. Its context map is in `docs/modules/account.md`.
- The manifest also imports `publicConfig` from `@/infrastructure/config.ts` and `staticPageRouteName` from `@/infrastructure/static-pages.ts`. The dev blocks use them to show the session mode and link to the Terms page.
