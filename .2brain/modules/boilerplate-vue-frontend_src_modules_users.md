---
tags:
  - 2brain
  - 2brain/module
  - project/boilerplate-vue-frontend
type: module
module: src/modules/users/
files: 15
updated: 2026-12-29T06:25:21.645202+00:00
---

# src/modules/users/

## Purpose

The `users` module holds the admin-only user management screens: list/search, detail, create and edit. It registers them with the app's module registry and wraps the generated API client in a Pinia store. Credentials stay with the account owner. There is no password or second-factor control, and new users are emailed a link to choose their own credential.

## Key parts

- **Manifest and routing**
  - `module.ts` declares routes, a navigation entry, response schemas, locale loaders and audit/event link targets.
  - `routes.ts` holds the vue-router records. Each pairs a path with a lazy-loaded view and a `meta.access` level that the router guard enforces.
  - `response-schemas.ts` lists the response-schema rows for every operation the generated route table attributes to `users`. They are used to validate response envelopes.
- **Views** (`views/`)
  - `UsersList.vue` is the paginated search with a filter form and `DataTable`. Rows offer view, edit, delete, restore and hard-delete actions.
  - `UserTarget.vue` is the read-only detail page.
  - `UserCreate.vue` and `UserEdit.vue` are the create and edit forms. Controls on the detail and edit pages are gated by the row's server-provided `actions`.
- **Store and schemas**
  - `store.ts` is the Pinia `users` store. It builds on the toolkit's `useStructureCrudApi` for CRUD, a record cache and paginated search. It adds a multipart branch for avatar uploads. It also adds hand-written actions for hard delete, restore, activate/deactivate and role changes.
  - `schemas.ts` has the Zod schemas for the create and edit forms. Error messages are thunks resolved through i18n at parse time, and length bounds and the website pattern come from `@api/schemas`.
- **Access-change dialog**
  - `components/UserAccessDialog.vue` is the role select and active switch, followed by a confirm step that warns deactivation logs the user out everywhere. With `options.skipPicker: true` it shows only the confirm step.
  - `composables/use-user-access-dialog.ts` wraps the dialog in a promise so callers can `await` the admin's decision.
- **Composables**
  - `use-role-options.ts` supplies role options from the `abilities` returned by `GET /account`, held in the session store. This means only roles the caller may assign are offered.
  - `use-user-summary.ts` provides the hero heading and subheading, role chip and status chip shared by `UserTarget.vue` and `UserEdit.vue`.
- **Public surface**
  - `index.ts` is the barrel of what sibling modules may import.
  - `enums.ts` re-exports two runtime enums from `@api`, because `.vue` files may not import `@api` directly.

## How it connects

- **`src/modules/account/`**: the role options come from the `abilities` in `GET /account`, held in the session store. The listed dependency on `account/` and `account/views/` is consistent with this. The supplied evidence doesn't say exactly which files link them.
- **`src/infrastructure/utils/`**: a listed dependency. The evidence doesn't say which utilities are used.
- **`scripts/lighthouse/`**: a listed dependency. The evidence doesn't describe how it relates to this module.
- **Generated API (`@api`) and toolkit**: the store and schemas depend on the generated client and contract. The store also uses the toolkit's `useStructureCrudApi`. The module barrel (`index.ts`) is the only entry point for other modules.

## Where to start

- `module.ts`: shows how the module plugs into the app, and points to its routes, schemas and locales.
- `store.ts`: all the views and the access dialog go through it for the API.
- Then read `views/UsersList.vue` with `components/UserAccessDialog.vue` to see the main flow.

## Connected modules
```mermaid
flowchart LR
    m_src_modules_users["src/modules/users/"]
    m_scripts_lighthouse["scripts/lighthouse/<br/>13 files"]
    m_src_infrastructure_utils["src/infrastructure/utils/<br/>23 files"]
    m_src_modules_account["src/modules/account/<br/>18 files"]
    m_src_modules_account_views["src/modules/account/views/<br/>14 files"]
    m_src_modules_users --- m_scripts_lighthouse
    m_src_modules_users --- m_src_infrastructure_utils
    m_src_modules_users --- m_src_modules_account
    m_src_modules_users --- m_src_modules_account_views
    style m_src_modules_users stroke-width:3px
```

[[boilerplate-vue-frontend_scripts_lighthouse|scripts/lighthouse/]] · [[boilerplate-vue-frontend_src_infrastructure_utils|src/infrastructure/utils/]] · [[boilerplate-vue-frontend_src_modules_account|src/modules/account/]] · [[boilerplate-vue-frontend_src_modules_account_views|src/modules/account/views/]]

## Files
- `src/modules/users/components/UserAccessDialog.vue` — A dialog for an admin to change another user's (or their own) role and active status. It has a role select and an active switch. A confirm step follows, which names the target user and warns about deactivation, which logs the user out everywhere. The same component serves two entry points. The users list and the detail page open it with the picker step. `UserEdit.vue` has already collected the values in its own form, so it opens the dialog with `options.skipPicker: true` to show only the confirm step.
- `src/modules/users/composables/use-role-options.ts` — Composable that supplies the options for every role `v-select` in the users module. The list of roles comes from the server (the `abilities` returned by `GET /account`, held in the session store) rather than from a hardcoded list in the repo. The picker therefore offers only roles the caller may assign, so a write is not answered with `409`.
- `src/modules/users/composables/use-user-access-dialog.ts` — A promise wrapper around `UserAccessDialog.vue`. A caller can `await` the admin's decision with `request(...).then((result) => ...)`, the same way it awaits `useDialogStore().confirm()`. It doesn't need its own open flag or resolver. The dialog stays a plain `v-model` component, and this composable holds the logic that `UsersList.vue`, `UserTarget.vue` and `UserEdit.vue` would otherwise each reimplement.
- `src/modules/users/composables/use-user-summary.ts` — Provides the four read-only labels that both user pages (`UserTarget.vue` and `UserEdit.vue`) show about the routed user: hero heading, hero subheading, role chip and status chip. They are pure `computed`s over an already-loaded user. Each page keeps its own store read, and only the wording lives here.
- `src/modules/users/enums.ts` — Re-exports two runtime enum constants from the generated API (`@api`) for the users module. `.vue` files may not import `@api` directly, so templates that branch on these enums get them through this file and the module barrel instead.
- `src/modules/users/index.ts` — Public barrel for the Users module. It collects everything a sibling module is allowed to import from Users into one entry point.
- `src/modules/users/module.ts` — Module manifest for the `users` module. It registers the admin-only user screens (list, detail, create, edit) with the app's module registry by declaring routes, a navigation entry, response schemas, locale loaders, and audit/event link targets.
- `src/modules/users/response-schemas.ts` — Declares the response-schema rows for the `users` backend module. These rows cover every operation that the generated route table (built from `openapi.yaml`'s `x-module` stamps) attributes to `users`. They are used to validate response envelopes against the API contract.
- `src/modules/users/routes.ts` — Route table for the users module. It declares the vue-router records for listing, creating, viewing and editing users. Each record pairs a path with a lazy-loaded view and a `meta.access` level that the router guard enforces.
- `src/modules/users/schemas.ts` — Defines the Zod validation schemas for the user forms (create and edit). Error messages are thunks (`error: () => translate(...)`), so they resolve through i18n at parse time. Changing the locale therefore takes effect without rebuilding the schemas. Length bounds and the website pattern come from the generated API contract (`@api/schemas`).
- `src/modules/users/store.ts` — Defines the Pinia `users` store. It uses the toolkit's `useStructureCrudApi` to provide users CRUD, a record cache, and paginated search. It adds a multipart branch for create/update when an avatar is attached. It also adds hand-written actions for hard delete, restore, activate/deactivate, and role changes. These sit on top of the generated API client (`@api`).
- `src/modules/users/views/UserCreate.vue` — Admin page for creating a user. It renders a form (email, username, optional avatar, role, locale, active flag) and submits it through the users store. There is no password field. The form tells the visitor that the new owner is emailed a link to choose their own credential. On success it opens the new user's detail page.
- `src/modules/users/views/UserEdit.vue` — Admin page for editing an existing user: username, role, locale, phone, website and avatar. It has no email or password field, because credentials belong to the account owner. Each control is gated by the row's server-provided `actions`. Role changes and deactivation go through a confirmation dialog before anything is sent.
- `src/modules/users/views/UserTarget.vue` — Read-only user detail page. It loads one user by the route `id` and shows the user's identity, role, status and timestamps. It also offers a "Manage access" shortcut that opens `UserAccessDialog`, so staff can change a user's role or active status without opening the full edit form. Controls are driven by the row's server-supplied `actions`. There is deliberately no staff control for a user's password or second factor.
- `src/modules/users/views/UsersList.vue` — The users list/search page (component name `UsersListPage`). It connects the users store's paginated search to a filter form and a `DataTable`. Each row has view, edit, delete, restore and hard-delete actions, and an access-change dialog.

---
[[boilerplate-vue-frontend_INDEX|← boilerplate-vue-frontend index]]
