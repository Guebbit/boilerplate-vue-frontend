---
source: src/modules/users/module.ts
source_sha256: 91034b7ab4680695bac67fd1fcb04bcdf8d12e1265d1b0454fb8bc7b70b80377
context_sha256: c85307aad558d9409d37285c2fd2be037faffbe211cccd772bd290983729fb58
generated_at: 2026-12-14T11:12:44.166615+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/users/module.ts

## Purpose
Module manifest for the `users` module. It registers the admin-only user screens (list, detail, create, edit) with the app's module registry by declaring routes, a navigation entry, response schemas, locale loaders, and audit/event link targets.

## Key elements
- **Default export** – an object typed with `satisfies AppModule` and named `'users'`. It holds the fields below.
- **`routes`** – imported from `./routes`.
- **`navigation`** – one entry: `UsersList`, labelled `navigation.label-users-list`, plural `2`, order `50`, in the `admin` section, with the lucide `Users` icon.
- **`auditTargets`** – `{ user: 'UserTarget' }`. This is the staff page for an account, used by the audit log and the bell.
- **`eventTargets`** – `{ user: 'UserTarget', 'user.erased': false }`. An erased account has no page, so `user.erased` maps to `false`.
- **`loadingKeys`** – `['users']`.
- **`responseSchemas`** – a lazy dynamic import of `./response-schemas`, which returns `usersResponseSchemas`.
- **`locales`** – lazy-loaded `en` and `it` JSON dictionaries from `./locales/`, passed through `dictionary` from `@/kernel/registry`.
- **`devBlocks`** – a "Accounts, by staff" documentation block, set only when `import.meta.env.DEV` is true and `undefined` otherwise. It links to `docs/modules/users.md` and lists these lines:
  - Search, filter, sort; delete, restore, erase (route `UsersList`).
  - Create, with a set-up mail (route `UserCreate`).
  - One account: state, picture, role, history (route `UsersList`).
  - Erasure across modules, phone encryption (marked `serverOnly`).

## Relationships
- **`./routes`** (`src/modules/users/routes.ts`): the default export is used as the module's `routes`. The route names `UsersList` and `UserCreate` used in the navigation and dev blocks come from the module's route set.
- **`src/modules/account/module.ts`**: the doc comment says account reads from users, not the reverse. Account takes the field rules shared by signup and password forms from users. Users depends on nothing.
- **`src/modules/users/tests/record-targets.spec.ts`**: a test file in this module. The file does not show what it asserts. The `auditTargets` and `eventTargets` maps are the likely subject, judging by the filename.

## Notes
- `devBlocks` is development-only. Vite folds `import.meta.env.DEV` to `false` in a build, so the text does not reach production.
- The `UserTarget` name is a string reference, so it must match a route or target defined elsewhere. It is not imported here.
- The module is classed as subdomain `generic`. Its context map is in `docs/modules/users.md` under "Its neighbourhood".
