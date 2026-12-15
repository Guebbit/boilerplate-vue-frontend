---
source: src/modules/account/module.ts
generated_at: 2026-12-14T10:13:06.133853+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/account/module.ts

## Purpose
Module manifest for `account`: a plain object satisfying `AppModule` that is spliced into the kernel registry by name. Declaring its routes, nav entry, response schemas, locale loaders, slot contributions and session credential is what "having this module enabled" means. It covers the visitor's own account: login, signup, profile, password reset and account deletion.

## Key elements
- **Default export** (`satisfies AppModule`), with these fields:
  - `name: 'account'`, `loadingKeys: ['account']`, `routes` (from `./routes`).
  - `navigation`: a single `Profile` entry (section `account`, order 70, `IdCard` icon, label `navigation.label-profile`, `plural: 2`).
  - `eventTargets: { account: 'UserTarget' }`, so a parked account event opens the account's own page.
  - `responseSchemas`: lazy import of `./response-schemas` (`accountResponseSchemas`).
  - `locales`: lazy `en` and `it` JSON dictionaries, wrapped with `dictionary`.
  - `setup`: fires `useCredentialStore().loadSessionMode()` once at boot, fire-and-forget. The call never rejects. It loads the public config (session mode, OAuth providers, human check).
  - `devBlocks`: development-only checklist blocks. They are gated on `import.meta.env.DEV`, which Vite folds to `false` in a build. One block covers account features and one covers `access` (roles and permissions). Lines link to routes, some through `routeOf` into `users` or `observability`. One line shows `publicConfig.value?.session.mode` through a `detail` callback, and some lines are `serverOnly`.
  - `slots`: lazy `defineAsyncComponent` contributions:
    - `privacy-storage`: `AccountStorageRows`.
    - `privacy-sections`: `AccountPrivacyItem`.
    - `app-banners`: `AppVerificationBanner` and `AppStaffEnrollmentBanner`.
    - `app-dialogs`: `ReauthDialog` and `IdleSessionDialog`.
- **`session: SessionCredential`**: how this module proves a session to the shell.
  - `authorize` sets `Authorization: Bearer <accessToken>` when a token exists. In `cookie` mode there is no token, and the HttpOnly cookie is sent on its own.
  - `hasSession` and `restore` delegate to the credential store.
  - `noteActivity` calls the credential store's `noteActivity`.
  - `onUnauthorized` comes from `./session-refresh`.
  - `persistLocale` is `persistLocalePreference`, from `./locale-preference`.
- **`declare module '@/kernel/slots'`**: augments `SlotNames` with `'terms-sections': true`. This is the checklist in the red box on the Terms page. It takes no props, and each contribution is one or more `<li>` elements.

## Relationships
- `src/modules/account/stores/credential.ts`: `useCredentialStore` supplies the access token, session state, `restore`, `noteActivity` and `loadSessionMode` used by `session` and `setup`.
- `src/modules/account/session-refresh.ts`: provides `onUnauthorized`.
- `src/modules/account/locale-preference.ts`: provides `persistLocalePreference`.
- `src/modules/account/routes.ts`: provides the route table.
- `src/modules/users/module.ts` and `src/modules/observability/module.ts`: the dev-block lines use `routeOf: 'users'` (`UsersList`) and `routeOf: 'observability'` (`Admin`) to link into their routes. The file's doc comment also says forms validate against `usersSchema`/`usersPasswordSchema` from the users barrel. No such import appears in this file.
- `src/modules/account/tests/development-block.spec.ts`, `record-targets.spec.ts`, `session-credential.spec.ts` and `session-refresh.spec.ts`, plus `scripts/audit/tier-parity/tier-parity.ts`, are graph neighbors. Their interaction is not visible in this file.
- This file also imports the `SessionCredential` type from `@/infrastructure/session`, `staticPageRouteName('terms')` from `@/infrastructure/static-pages.ts` and `publicConfig` from `@/infrastructure/config.ts`.

## Notes
- The manifest is read before Pinia is installed. Every `session` member and `setup` therefore calls `useCredentialStore()` inside the call, never at module scope.
- The doc comment says the session's proof (the credential store) lives here, while who the visitor is (`viewer`, rules, `isAuth`) stays in `infrastructure/session`. Router guards need that information before any domain code runs.
- The `SlotNames` augmentation must name the exact interface that `@/kernel/slots` declares. Declaration merging only works against that exact interface.
- The doc comment marks the subdomain as `generic` and points to `docs/modules/account.md` for the context map.
- Slot components are lazy so none joins the eager entry chunk.
